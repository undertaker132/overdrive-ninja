#include "Core/OverdriveSimSubsystem.h"
#include "Overdrive.h"
#include "Core/OverdriveSettings.h"
#include "Core/OverdriveBulletView.h"
#include "Player/NinjaPawn.h"
#include "Enemies/OverdriveEnemy.h"
#include "Bosses/OverdriveBoss.h"
#include "Engine/World.h"

namespace
{
	constexpr float StepDt = 1.f / 60.f;
	constexpr int32 MaxStepsPerFrame = 5;
	const float StyleRankAt[7] = { 0.f, 90.f, 200.f, 340.f, 500.f, 680.f, 860.f };

	template <typename RowT>
	bool LoadRow(const TSoftObjectPtr<UDataTable>& Table, FName Row, RowT& Out)
	{
		UDataTable* DT = Table.LoadSynchronous();
		if (!DT) { UE_LOG(LogOverdrive, Warning, TEXT("A DataTable is not set in Project Settings > Overdrive")); return false; }
		const RowT* R = DT->FindRow<RowT>(Row, TEXT("Overdrive"));
		if (!R) { UE_LOG(LogOverdrive, Warning, TEXT("Row %s not found in %s"), *Row.ToString(), *DT->GetName()); return false; }
		Out = *R; return true;
	}
}

const FOverdriveTuning& UOverdriveSimSubsystem::Tuning() const { return UOverdriveSettings::T(); }
ANinjaPawn* UOverdriveSimSubsystem::GetPlayer() const { return Player.Get(); }
AOverdriveBoss* UOverdriveSimSubsystem::GetBoss() const { return Boss.Get(); }

void UOverdriveSimSubsystem::SetPlayer(ANinjaPawn* InPlayer)
{
	const bool bNew = Player.Get() != InPlayer;
	Player = InPlayer;
	if (bNew && bRunning && InPlayer) InPlayer->ResetForRun(*this);
}

// ------------------------------------------------------------------ starting and stopping
void UOverdriveSimSubsystem::BeginCommon(FName DifficultyRow)
{
	const UOverdriveSettings& S = UOverdriveSettings::Get();
	Difficulty = FOverdriveDifficultyRow();
	Difficulty.EnemyHP = Difficulty.EnemySpeed = Difficulty.BulletSpeed = Difficulty.FireRate = Difficulty.SpawnRate = 1.f;
	Difficulty.ScoreMult = Difficulty.CreditMult = Difficulty.BossHP = 1.f; Difficulty.DDAMin = 0.2f; Difficulty.DDAMax = 1.f;
	LoadRow(S.Difficulties, DifficultyRow, Difficulty);
	static const FName Order[] = { TEXT("rookie"), TEXT("ronin"), TEXT("samurai"), TEXT("overdrive"), TEXT("shinigami") };
	DiffIndex = 1; for (int32 i = 0; i < 5; ++i) if (Order[i] == DifficultyRow) DiffIndex = i;

	StopRun();
	Run = FOverdriveRunStats();
	Run.Skill = FMath::Clamp(0.5f, Difficulty.DDAMin, Difficulty.DDAMax);
	Random.Initialize(FMath::Rand());
	Accumulator = HitStop = SlowTime = 0.f; SlowFactor = 1.f;
	SpawnTimer = 0.8f; CarKills = 0; Car = 1; bWon = false; PendingBoss = NAME_None;
	for (uint8& K : StyleRecent) K = 255;
	StyleIndex = 0;

	if (!BulletView) BulletView = GetWorld()->SpawnActor<AOverdriveBulletView>();
	if (ANinjaPawn* P = Player.Get()) P->ResetForRun(*this);
	bRunning = true;
}

void UOverdriveSimSubsystem::StartStage(FName StageRow, FName DifficultyRow)
{
	BeginCommon(DifficultyRow);
	bEndless = false;
	Stage = FOverdriveStageRow();
	if (!LoadRow(UOverdriveSettings::Get().Stages, StageRow, Stage)) { Stage.Objective = TEXT("kill"); Stage.ObjectiveCount = 12; Stage.SpawnPool.Add(TEXT("drone"), 1.f); Stage.MaxAlive = 4; Stage.SpawnInterval = 1.5f; }
	PoolTypes.Reset(); PoolWeights.Reset(); PoolSum = 0.f;
	for (const TPair<FName, float>& KV : Stage.SpawnPool) { PoolTypes.Add(KV.Key); PoolWeights.Add(KV.Value); PoolSum += KV.Value; }
	MaxAlive = Stage.MaxAlive; SpawnInterval = FMath::Max(0.1f, Stage.SpawnInterval); EliteChance = Stage.EliteChance;
	if (Stage.Objective == TEXT("boss")) PendingBoss = Stage.ObjectiveBoss;
	if (Stage.Objective != TEXT("kill") && Stage.Objective != TEXT("survive") && Stage.Objective != TEXT("boss"))
		UE_LOG(LogOverdrive, Log, TEXT("Objective '%s' is not ported yet: playing it as survive 60 s (see GDD section 8)"), *Stage.Objective.ToString());
}

void UOverdriveSimSubsystem::StartEndless(FName DifficultyRow)
{
	BeginCommon(DifficultyRow);
	bEndless = true;
	Stage = FOverdriveStageRow(); Stage.Objective = TEXT("endless");
	PoolTypes = { TEXT("drone"), TEXT("sniper") }; PoolWeights = { 5.f, 2.f }; PoolSum = 7.f;
	MaxAlive = 5; SpawnInterval = 1.4f; EliteChance = 0.f;
}

void UOverdriveSimSubsystem::StopRun()
{
	bRunning = false;
	for (AOverdriveEnemy* E : Enemies) if (IsValid(E)) E->Destroy();
	Enemies.Reset();
	if (AOverdriveBoss* B = Boss.Get()) B->Destroy();
	Boss = nullptr;
	Bullets.Reset(); PendingBullets.Reset();
	TokenHolders.Reset();
}

void UOverdriveSimSubsystem::FailRun()
{
	if (!bRunning) return;
	bRunning = false;
	OnStageFailed.Broadcast();
}

void UOverdriveSimSubsystem::ClearStage()
{
	if (bWon) return;
	bWon = true; bRunning = false;
	AddHitStop(0.25f); // WIPEOUT: the last kill freezes the frame
	OnStageCleared.Broadcast();
}

// ------------------------------------------------------------------ the clock
void UOverdriveSimSubsystem::Tick(float DeltaTime)
{
	if (!bRunning && !bWon) { SyncViews(); return; }
	const float Dt = FMath::Min(DeltaTime, 0.25f);
	if (SlowTime > 0.f) SlowTime -= Dt;
	if (HitStop > 0.f) { HitStop -= Dt; SyncViews(); return; } // hit-stop: the world holds still for a beat
	if (!bRunning) { SyncViews(); return; }
	Accumulator += Dt * (SlowTime > 0.f ? SlowFactor : 1.f);
	int32 Steps = 0;
	while (Accumulator >= StepDt && Steps < MaxStepsPerFrame && bRunning)
	{
		SimStep(StepDt);
		Accumulator -= StepDt; ++Steps;
		if (HitStop > 0.f) { Accumulator = 0.f; break; }
	}
	if (Steps == MaxStepsPerFrame) Accumulator = 0.f;
	SyncViews();
}

void UOverdriveSimSubsystem::SimStep(float Dt)
{
	ANinjaPawn* P = Player.Get();
	if (!P) return;
	Run.Time += Dt;
	if (Run.OverdriveTime > 0.f) Run.OverdriveTime -= Dt;
	if (Run.Combo > 0) { Run.ComboTimer -= Dt; if (Run.ComboTimer <= 0.f) Run.Combo = 0; }
	// style drains: 10 points/s plus 5.5% of itself
	if (Run.Style > 0.f)
	{
		Run.Style = FMath::Max(0.f, Run.Style - Dt * (10.f + Run.Style * 0.055f));
		int32 Rk = 0; for (int32 i = 0; i < 7; ++i) if (Run.Style >= StyleRankAt[i]) Rk = i;
		Run.StyleRank = FMath::Min(Run.StyleRank, Rk);
	}

	P->SimStep(Dt, *this);
	StepDirector(Dt);
	if (AOverdriveBoss* B = Boss.Get()) { B->SimStep(Dt, *this); if (IsValid(B)) B->Collide(*this); }
	if (!bRunning) return;
	StepEnemies(Dt);
	if (!bRunning) return;
	StepBullets(Dt);
	StepObjective();
}

// ------------------------------------------------------------------ the director
FName UOverdriveSimSubsystem::PickSpawnType()
{
	float R = Random.FRand() * PoolSum;
	for (int32 i = 0; i < PoolTypes.Num(); ++i) { R -= PoolWeights[i]; if (R <= 0.f) return PoolTypes[i]; }
	return PoolTypes.Num() ? PoolTypes[0] : FName(TEXT("drone"));
}

void UOverdriveSimSubsystem::StepDirector(float Dt)
{
	const FOverdriveTuning& T = Tuning();
	if (PendingBoss != NAME_None && !Boss.IsValid() && Run.Time > 1.f) { SpawnBoss(PendingBoss, bEndless ? 1 + Car / 3 : 1); PendingBoss = NAME_None; }
	if (Boss.IsValid() && !bEndless && Stage.Objective == TEXT("boss")) { MaxAlive = FMath::Min(MaxAlive, 2); }
	const int32 Cap = FMath::Min(T.MaxEnemies - 2, MaxAlive + FMath::RoundToInt(Run.Skill * 2.f));
	SpawnTimer -= Dt;
	int32 Alive = 0; for (const AOverdriveEnemy* E : Enemies) if (E && E->bAlive) ++Alive;
	if (PoolTypes.Num() && MaxAlive > 0 && SpawnTimer <= 0.f && Alive < Cap)
	{
		const FName Type = PickSpawnType();
		const bool bElite = Random.FRand() < EliteChance + Difficulty.EliteChance && Type != TEXT("mini");
		SpawnEnemy(Type, FVector2D::ZeroVector, bElite, true);
		SpawnTimer = SpawnInterval / (Difficulty.SpawnRate * (0.75f + Run.Skill * 0.5f));
	}
}

AOverdriveEnemy* UOverdriveSimSubsystem::SpawnEnemy(FName TypeId, FVector2D Pos, bool bElite, bool bRandomEdge)
{
	const UOverdriveSettings& S = UOverdriveSettings::Get();
	const FOverdriveTuning& T = Tuning();
	FOverdriveEnemyRow Row; Row.HP = 1.f; Row.Radius = 15.f; Row.Speed = 140.f; Row.Score = 100; Row.Coins = 2;
	LoadRow(S.Enemies, TypeId, Row);
	TSubclassOf<AOverdriveEnemy> Class = AOverdriveEnemy::StaticClass();
	if (const TSoftClassPtr<AOverdriveEnemy>* C = S.EnemyClasses.Find(TypeId)) { if (UClass* L = C->LoadSynchronous()) Class = L; }
	else if (UClass* D = S.DefaultEnemyClass.LoadSynchronous()) Class = D;
	if (bRandomEdge) Pos = FVector2D(T.ArenaLeft + 30.f + Random.FRand() * (T.ArenaRight - T.ArenaLeft - 60.f), Random.FRand() < 0.5f ? -30.f : T.ArenaLength + 30.f);
	FActorSpawnParameters SP; SP.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	AOverdriveEnemy* E = GetWorld()->SpawnActor<AOverdriveEnemy>(Class, OD::ToWorld(Pos, T), FRotator::ZeroRotator, SP);
	if (!E) return nullptr;
	static int32 NextUid = 0;
	E->Uid = ++NextUid;
	E->SimPos = Pos;
	E->InitEnemy(TypeId, Row, bElite, *this);
	Enemies.Add(E);
	return E;
}

AOverdriveBoss* UOverdriveSimSubsystem::SpawnBoss(FName BossId, int32 Level)
{
	const UOverdriveSettings& S = UOverdriveSettings::Get();
	FOverdriveBossRow Row; LoadRow(S.Bosses, BossId, Row);
	TSubclassOf<AOverdriveBoss> Class = AOverdriveBoss::StaticClass();
	if (const TSoftClassPtr<AOverdriveBoss>* C = S.BossClasses.Find(BossId)) { if (UClass* L = C->LoadSynchronous()) Class = L; }
	else if (UClass* D = S.DefaultBossClass.LoadSynchronous()) Class = D;
	FActorSpawnParameters SP; SP.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;
	AOverdriveBoss* B = GetWorld()->SpawnActor<AOverdriveBoss>(Class, FVector::ZeroVector, FRotator::ZeroRotator, SP);
	if (!B) return nullptr;
	B->InitBoss(BossId, Row, Level, *this);
	Boss = B;
	OnBossSpawned.Broadcast(B);
	return B;
}

void UOverdriveSimSubsystem::Shoot(FVector2D Pos, float Angle, float Speed, uint8 Kind)
{
	if (Bullets.Num() + PendingBullets.Num() > 600) return;
	FOverdriveBullet B;
	B.Pos = Pos; B.Vel = OD::Dir(Angle) * Speed * Difficulty.BulletSpeed; B.Kind = Kind;
	B.Radius = Kind == 1 ? 10.f : Kind == 2 ? 8.f : Kind == 4 ? 4.f : 6.f;
	(bSteppingBullets ? PendingBullets : Bullets).Add(B);
}

// ------------------------------------------------------------------ attack tokens
bool UOverdriveSimSubsystem::TryTakeAttackToken(AOverdriveEnemy* Enemy)
{
	if (TokenHolders.Contains(Enemy)) return true;
	for (auto It = TokenHolders.CreateIterator(); It; ++It) if (!It->IsValid() || !(*It)->bAlive) It.RemoveCurrent();
	const FOverdriveTuning& T = Tuning();
	const int32 Max = (DiffIndex == 0 || Boss.IsValid()) ? T.TokensLow : DiffIndex <= 2 ? T.TokensMid : T.TokensHigh;
	if (TokenHolders.Num() >= Max) return false;
	TokenHolders.Add(Enemy);
	return true;
}

void UOverdriveSimSubsystem::ReleaseAttackToken(AOverdriveEnemy* Enemy) { TokenHolders.Remove(Enemy); }

// ------------------------------------------------------------------ enemies
void UOverdriveSimSubsystem::StepEnemies(float Dt)
{
	ANinjaPawn* P = Player.Get();
	const FOverdriveTuning& T = Tuning();
	const bool bDash = P->IsDashing();
	const float HitR = P->HitRadius();
	for (int32 i = 0; i < Enemies.Num() && bRunning; ++i)
	{
		AOverdriveEnemy* E = Enemies[i];
		if (!E || !E->bAlive) continue;
		E->SimStep(Dt, *this);
		if (!E->bAlive || !E->CanBeHit()) continue;
		const float D = FVector2D::Distance(P->SimPos, E->SimPos);
		if (bDash) { if (D < HitR + E->Radius) P->HitEnemy(E, *this); }
		else if (D < T.PlayerRadius + E->Radius - 2.f)
		{
			if (E->TypeId == TEXT("courier") || E->TypeId == TEXT("treasure") || E->TypeId == TEXT("dummy")) continue;
			if (E->TypeId == TEXT("bomber")) { E->Explode(*this); continue; }
			if (P->Hurt(*this))
			{
				if (E->TypeId == TEXT("drone") || E->TypeId == TEXT("mini") || E->TypeId == TEXT("phantom") || E->TypeId == TEXT("clone")) { E->bAlive = false; E->OnDeath(0.f, false); }
				else E->SimPos += OD::Dir(OD::AngleOf(E->SimPos - P->SimPos)) * 40.f;
			}
		}
	}
	for (int32 i = Enemies.Num() - 1; i >= 0; --i)
	{
		AOverdriveEnemy* E = Enemies[i];
		if (!E || !E->bAlive) { if (IsValid(E)) { ReleaseAttackToken(E); E->SetLifeSpan(1.5f); } Enemies.RemoveAtSwap(i); } // a short life left for the death animation
	}
}

AOverdriveEnemy* UOverdriveSimSubsystem::NearestEnemy(const FVector2D& From, float MaxDist) const
{
	AOverdriveEnemy* Best = nullptr; float BestD = MaxDist;
	for (AOverdriveEnemy* E : Enemies) if (E && E->bAlive) { const float D = FVector2D::Distance(From, E->SimPos); if (D < BestD) { BestD = D; Best = E; } }
	return Best;
}

// ------------------------------------------------------------------ bullets
bool UOverdriveSimSubsystem::ReflectedShotHits(FOverdriveBullet& B)
{
	const float A = OD::AngleOf(B.Vel);
	const float Dmg = B.Damage;
	for (AOverdriveEnemy* E : Enemies)
		if (E && E->bAlive && FVector2D::Distance(E->SimPos, B.Pos) < E->Radius + B.Radius) { E->ApplyDamage(Dmg, A, false, 4, *this); return true; }
	if (AOverdriveBoss* Bo = Boss.Get())
	{
		if (!Bo->IsFighting()) return false;
		for (int32 i = 0; i < Bo->Parts.Num(); ++i)
			if (Bo->Parts[i].bAlive && FVector2D::Distance(Bo->Parts[i].Pos, B.Pos) < Bo->Parts[i].Radius + B.Radius) { Bo->HitPart(i, Dmg, *this); return true; }
		if (FVector2D::Distance(Bo->SimPos, B.Pos) < Bo->Radius + B.Radius) { Bo->HitBody(Dmg, B.Pos, false, *this); return true; }
	}
	return false;
}

void UOverdriveSimSubsystem::StepBullets(float Dt)
{
	ANinjaPawn* P = Player.Get();
	const FOverdriveTuning& T = Tuning();
	const bool bDash = P->IsDashing();
	const float HitR = P->HitRadius();
	bSteppingBullets = true;
	for (FOverdriveBullet& B : Bullets)
	{
		if (!B.bAlive || !bRunning) continue;
		B.Age += Dt;
		const float Sp = B.Vel.Size();
		auto Steer = [&](const FVector2D& Target, float Turn)
		{
			const float Cur = OD::AngleOf(B.Vel), Want = OD::AngleOf(Target - B.Pos);
			const float D = FMath::Clamp(OD::AngDiff(Want, Cur), -Turn * Dt, Turn * Dt);
			B.Vel = OD::Dir(Cur + D) * Sp;
		};
		if (B.bReflected) // reflected shots home on the nearest enemy or the boss
		{
			FVector2D Target; bool bFound = false; float Best = 1e9f;
			for (const AOverdriveEnemy* E : Enemies) if (E && E->bAlive) { const float D = FVector2D::Distance(E->SimPos, B.Pos); if (D < Best) { Best = D; Target = E->SimPos; bFound = true; } }
			if (const AOverdriveBoss* Bo = Boss.Get()) if (Bo->IsFighting() && FVector2D::Distance(Bo->SimPos, B.Pos) < Best) { Target = Bo->SimPos; bFound = true; }
			if (bFound) Steer(Target, 3.f);
		}
		else if (B.Kind == 2) { Steer(P->SimPos, 1.8f); if (B.Age > 6.f) B.bAlive = false; }
		B.Pos += B.Vel * Dt;
		if (B.Pos.X < T.ArenaLeft - 80.f || B.Pos.X > T.ArenaRight + 80.f || B.Pos.Y < -40.f || B.Pos.Y > T.ArenaLength + 40.f) { B.bAlive = false; continue; }
		if (!B.bReflected)
		{
			const float D = FVector2D::Distance(P->SimPos, B.Pos);
			if (bDash && D < HitR + B.Radius + 6.f) P->ParryBullet(B, *this);           // every dash parries
			else if (!bDash && D < T.PlayerRadius + B.Radius - 3.f) { if (P->IFrames <= 0.f && !IsOverdriveActive()) { B.bAlive = false; P->Hurt(*this); } }
			else if (!bDash && !B.bGrazed && D < T.PlayerRadius + B.Radius + T.GrazePad) P->Graze(B, *this);
		}
		else if (ReflectedShotHits(B)) B.bAlive = false;
	}
	bSteppingBullets = false;
	Bullets.RemoveAll([](const FOverdriveBullet& B) { return !B.bAlive; });
	Bullets.Append(PendingBullets); PendingBullets.Reset();
}

// ------------------------------------------------------------------ objectives
float UOverdriveSimSubsystem::GetObjectiveProgress() const
{
	if (Stage.Objective == TEXT("kill")) return Stage.ObjectiveCount > 0 ? float(Run.Kills) / Stage.ObjectiveCount : 0.f;
	if (Stage.Objective == TEXT("boss")) { const AOverdriveBoss* B = Boss.Get(); return B ? 1.f - B->HP / FMath::Max(1.f, B->MaxHP) : 0.f; }
	const float S = Stage.ObjectiveSeconds > 0.f ? Stage.ObjectiveSeconds : 60.f;
	return Run.Time / S;
}

void UOverdriveSimSubsystem::StepObjective()
{
	if (bEndless) return;
	if (Stage.Objective == TEXT("kill")) { if (Run.Kills >= Stage.ObjectiveCount) ClearStage(); }
	else if (Stage.Objective == TEXT("boss")) { /* cleared in OnBossKilled */ }
	else if (GetObjectiveProgress() >= 1.f) ClearStage();
}

// ------------------------------------------------------------------ scoring
void UOverdriveSimSubsystem::AddScore(float BasePoints) { Run.Score += (int64)FMath::RoundToDouble((double)BasePoints * Difficulty.ScoreMult); }

void UOverdriveSimSubsystem::AddCombo(int32 N)
{
	const int32 Before = Run.Combo;
	Run.Combo += N; Run.ComboTimer = Tuning().ComboWindow; Run.MaxCombo = FMath::Max(Run.MaxCombo, Run.Combo);
	if (Run.Combo / 10 > Before / 10) OnComboMilestone.Broadcast(Run.Combo);
}

void UOverdriveSimSubsystem::AddStyle(EOverdriveStyle Kind, float Base)
{
	if (!bRunning) return;
	int32 N = 0; for (uint8 K : StyleRecent) if (K == uint8(Kind)) ++N;
	const float Mult = N == 0 ? 1.25f : N == 1 ? 1.f : N == 2 ? 0.7f : N == 3 ? 0.45f : 0.25f;
	StyleRecent[StyleIndex] = uint8(Kind); StyleIndex = (StyleIndex + 1) % 6;
	Run.Style = FMath::Min(1000.f, Run.Style + Base * Mult);
	int32 Rk = 0; for (int32 i = 0; i < 7; ++i) if (Run.Style >= StyleRankAt[i]) Rk = i;
	if (Rk > Run.StyleRank) { Run.StyleRank = Rk; OnStyleRankUp.Broadcast(Rk); }
}

void UOverdriveSimSubsystem::HurtStyle()
{
	Run.Style *= 0.45f; Run.Combo = 0; ++Run.HitsTaken;
	int32 Rk = 0; for (int32 i = 0; i < 7; ++i) if (Run.Style >= StyleRankAt[i]) Rk = i;
	Run.StyleRank = Rk;
}

void UOverdriveSimSubsystem::AddOverdrive(float N)
{
	if (IsOverdriveActive()) return;
	const ANinjaPawn* P = Player.Get();
	if (P && P->Shields == 1) N *= 1.6f; // the last shield charges it faster
	Run.Overdrive = FMath::Min(100.f, Run.Overdrive + N);
}

void UOverdriveSimSubsystem::AddSkill(float Delta) { Run.Skill = FMath::Clamp(Run.Skill + Delta, Difficulty.DDAMin, Difficulty.DDAMax); }

void UOverdriveSimSubsystem::OnEnemyKilled(AOverdriveEnemy* E, float Angle, int32 Source)
{
	++Run.Kills; AddCombo(1);
	const ANinjaPawn* P = Player.Get();
	const EOverdriveStyle Kind = Source == 0 ? (P && P->bBounced ? EOverdriveStyle::Ricochet : EOverdriveStyle::Slash) : Source == 4 ? EOverdriveStyle::Reflect : EOverdriveStyle::Skill;
	AddStyle(Kind, Source == 0 ? (P && P->bBounced ? 55.f : 30.f) : Source == 4 ? 60.f : 40.f);
	AddScore(float(E->ScoreValue) * FMath::Max(1, Run.Combo));
	AddOverdrive(E->TypeId == TEXT("courier") ? 40.f : 4.f);
	AddSkill(0.015f);
	Run.Credits += FMath::RoundToInt(E->Coins * 2 * Difficulty.CreditMult); // coins are worth 2 (the pickup flight is cosmetic here)
	if (E->bMiniBoss) AddHitStop(Tuning().HitStopExecution);
	if (E->TypeId == TEXT("splitter") || E->Affix == 3)
		for (int32 K = -1; K <= 1; K += 2) if (AOverdriveEnemy* M = SpawnEnemy(TEXT("mini"), E->SimPos + FVector2D(K * 18.f, 0.f), false, false)) M->SpawnTimer = 0.1f;
	if (bEndless && ++CarKills >= 10) // the car is clear: every third car is a boss car
	{
		CarKills = 0; ++Car;
		static const FName BossOrder[] = { TEXT("warden"), TEXT("hydra"), TEXT("kage"), TEXT("shogun"), TEXT("raijin") };
		if (Car % 3 == 0 && !Boss.IsValid()) PendingBoss = BossOrder[(Car / 3 - 1) % 5];
		MaxAlive = FMath::Min(10, 5 + Car / 2);
		if (Car == 2) { PoolTypes.Add(TEXT("bomber")); PoolWeights.Add(2.f); PoolSum += 2.f; }
		if (Car == 3) { PoolTypes.Add(TEXT("brute")); PoolWeights.Add(1.f); PoolSum += 1.f; }
		if (Car == 4) { PoolTypes.Add(TEXT("weaver")); PoolWeights.Add(2.f); PoolSum += 2.f; }
		if (Car == 5) { PoolTypes.Add(TEXT("phantom")); PoolWeights.Add(2.f); PoolSum += 2.f; }
	}
}

void UOverdriveSimSubsystem::OnBossKilled(AOverdriveBoss* B)
{
	Run.Credits += FMath::RoundToInt(40 * 3 * Difficulty.CreditMult);
	if (B) B->SetLifeSpan(0.1f);
	Boss = nullptr;
	if (!bEndless && Stage.Objective == TEXT("boss")) ClearStage();
}

// ------------------------------------------------------------------ views
void UOverdriveSimSubsystem::SyncViews()
{
	const FOverdriveTuning& T = Tuning();
	if (ANinjaPawn* P = Player.Get()) P->SyncTransform(T);
	for (AOverdriveEnemy* E : Enemies) if (IsValid(E)) E->SyncTransform(T);
	if (AOverdriveBoss* B = Boss.Get()) B->SyncTransform(T);
	if (BulletView) BulletView->Sync(Bullets, T);
}
