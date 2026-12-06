#include "Enemies/OverdriveEnemy.h"
#include "Overdrive.h"
#include "Core/OverdriveSimSubsystem.h"
#include "Core/OverdriveSettings.h"
#include "Player/NinjaPawn.h"
#include "Components/SceneComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Core/OverdrivePlaceholder.h"

AOverdriveEnemy::AOverdriveEnemy()
{
	PrimaryActorTick.bCanEverTick = false; // stepped by UOverdriveSimSubsystem
	Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	RootComponent = Root;
	Body = CreateDefaultSubobject<USkeletalMeshComponent>(TEXT("Body"));
	Body->SetupAttachment(Root);
	Body->SetCollisionProfileName(TEXT("NoCollision"));
	Placeholder = OD::MakePlaceholder(this, Root);
}

void AOverdriveEnemy::InitEnemy(FName InType, const FOverdriveEnemyRow& Row, bool bInElite, UOverdriveSimSubsystem& Sim)
{
	const FOverdriveDifficultyRow& D = Sim.Diff();
	TypeId = InType;
	bMiniBoss = Row.bMiniBoss;
	bElite = bInElite && !bMiniBoss;
	Radius = Row.Radius * (bElite ? 1.2f : 1.f);
	float H = Row.HP <= 1.f ? (D.EnemyHP >= 1.7f ? 1.6f : 1.f) : Row.HP * D.EnemyHP; // 1-HP fodder stays one hit below SAMURAI
	if (bElite) H = H * 2.5f + 1.f;
	HP = MaxHP = H;
	Speed = Row.Speed * D.EnemySpeed * (bElite ? 1.12f : 1.f);
	ScoreValue = Row.Score * (bElite ? 3 : 1);
	Coins = Row.Coins * (bElite ? 3 : 1);
	bFrontShield = TypeId == TEXT("brute") || TypeId == TEXT("enforcer");
	bBubble = bElite;
	Cooldown = 1.f + Sim.Rng().FRand() * 1.2f;
	Age = Sim.Rng().FRand() * 10.f;
	SpawnTimer = 0.45f; State = 0; StateTimer = 0.f; Visibility = 1.f; bAlive = true; LastHitSeq = -1;
	if (TypeId == TEXT("enforcer")) Cooldown = 2.4f;
	if (TypeId == TEXT("phantom")) StateTimer = 1.2f;
	if (bElite) { Affix = 1 + Sim.Rng().RandHelper(5); if (Affix == 1) Speed *= 1.45f; }
	const float RCm = Radius * Sim.Tuning().UnitScale;
	OD::SetupPlaceholder(Placeholder, Body, RCm, RCm, bElite ? FLinearColor(1.f, 0.8f, 0.1f) : bMiniBoss ? FLinearColor(0.7f, 0.3f, 1.f) : FLinearColor(1.f, 0.15f, 0.25f));
	OnSpawned();
}

bool AOverdriveEnemy::IsFacing(const FVector2D& From) const
{
	return FMath::Abs(OD::AngDiff(OD::AngleOf(From - SimPos), Facing)) < 1.15f;
}

void AOverdriveEnemy::Chase(float Dt, float Sp, const FVector2D& To, float Weave)
{
	const float A = OD::AngleOf(To - SimPos) + FMath::Sin(Age * 3.f + Uid) * Weave;
	SimPos += OD::Dir(A) * Sp * Dt; Facing = A;
}

void AOverdriveEnemy::KeepRange(float Dt, float Sp, const FVector2D& To, float Near, float Far, float Strafe)
{
	const FVector2D D = To - SimPos; const float L = FMath::Max(1.f, D.Size()); const float A = OD::AngleOf(D);
	if (L < Near) SimPos -= D / L * Sp * Dt;
	else if (L > Far) SimPos += D / L * Sp * Dt;
	else SimPos += OD::Dir(A + UE_HALF_PI) * Sp * Strafe * Dt;
	Facing = A;
}

/** An attack may start only with a token (v123); returns true when the wind-up began. */
bool AOverdriveEnemy::WindUp(UOverdriveSimSubsystem& Sim, float Seconds)
{
	if (!bMiniBoss && !Sim.TryTakeAttackToken(this)) return false;
	OnTelegraph(Seconds);
	return true;
}

void AOverdriveEnemy::SimStep(float Dt, UOverdriveSimSubsystem& Sim)
{
	const FOverdriveTuning& T = Sim.Tuning();
	ANinjaPawn* P = Sim.GetPlayer();
	if (!P) return;
	if (SpawnTimer > 0.f) { SpawnTimer -= Dt; }
	if (Flash > 0.f) Flash -= 5.f * Dt;
	Age += Dt;
	const FVector2D To = P->SimPos, Delta = To - SimPos;
	const float Dist = FMath::Max(1.f, Delta.Size()), A = OD::AngleOf(Delta);
	const float Sp = Speed * (0.85f + Sim.RunRef().Skill * 0.3f);
	const float Fire = Sim.Diff().FireRate;

	if (TypeId == TEXT("drone") || TypeId == TEXT("mini") || TypeId == TEXT("splitter"))
	{
		Chase(Dt, Sp, To, TypeId == TEXT("splitter") ? 0.3f : 0.45f);
	}
	else if (TypeId == TEXT("sniper"))
	{
		KeepRange(Dt, Sp, To, 190.f, 320.f, 0.3f);
		if (State == 0) { Cooldown -= Dt * Fire; if (Cooldown <= 0.f && SpawnTimer <= 0.f && WindUp(Sim, 0.7f)) { State = 1; StateTimer = 0.7f; } }
		else { StateTimer -= Dt; if (StateTimer <= 0.f) { State = 0; Cooldown = 2.2f; Sim.Shoot(SimPos, A, 420.f, 4); Sim.ReleaseAttackToken(this); OnAttack(); } }
	}
	else if (TypeId == TEXT("brute"))
	{
		SimPos += Delta / Dist * Sp * Dt; Facing = A;
	}
	else if (TypeId == TEXT("bomber"))
	{
		if (State == 1) { StateTimer -= Dt; if (StateTimer <= 0.f) { Explode(Sim); return; } }
		else if (Dist < 110.f && SpawnTimer <= 0.f) { State = 1; StateTimer = 0.8f; OnTelegraph(0.8f); }
		else SimPos += Delta / Dist * Sp * Dt;
		Facing += Dt * 4.f;
	}
	else if (TypeId == TEXT("weaver"))
	{
		const float Rad = (Dist - 200.f) * 0.8f;
		SimPos += (OD::Dir(A + UE_HALF_PI) * Sp + OD::Dir(A) * Rad) * Dt; Facing = A;
		Cooldown -= Dt * Fire;
		if (Cooldown <= 0.f && SpawnTimer <= 0.f && WindUp(Sim, 0.f))
		{
			Cooldown = 2.4f; for (int32 K = -1; K <= 1; ++K) Sim.Shoot(SimPos, A + K * 0.28f, 290.f, 0);
			Sim.ReleaseAttackToken(this); OnAttack();
		}
	}
	else if (TypeId == TEXT("phantom"))
	{
		StateTimer -= Dt;
		if (State == 0) { SimPos += Delta / Dist * Sp * 0.5f * Dt; Visibility = 1.f; Facing = A; if (StateTimer <= 0.f && WindUp(Sim, 0.35f)) { State = 1; StateTimer = 0.35f; } }
		else if (State == 1) { Visibility = FMath::Max(0.08f, StateTimer / 0.35f); if (StateTimer <= 0.f)
			{ // v126: reappear BEHIND the player (opposite the last dash)
				const float R = FVector2D::Distance(SimPos, To), B = P->Angle + UE_PI + ((Uid & 1) ? 0.55f : -0.55f);
				SimPos = To + OD::Dir(B) * FMath::Clamp(R, 120.f, 170.f); State = 2; StateTimer = 0.35f; } }
		else if (State == 2) { Visibility = 1.f - StateTimer / 0.35f * 0.9f; if (StateTimer <= 0.f) { State = 3; StateTimer = 0.38f; Facing = A; } }
		else if (State == 3) { Visibility = 1.f; if (StateTimer <= 0.f) { State = 4; StateTimer = 0.32f; SimVel = OD::Dir(Facing) * 520.f * Sim.Diff().EnemySpeed; OnAttack(); } }
		else { SimPos += SimVel * Dt; if (StateTimer <= 0.f) { State = 0; StateTimer = 1.2f + Sim.Rng().FRand(); Sim.ReleaseAttackToken(this); } }
	}
	else if (TypeId == TEXT("mimic"))
	{
		if (State == 0) { SimPos += Delta / Dist * Sp * 0.6f * Dt; Facing = A; if (P->IsDashing() && SeenDashSeq != P->DashSeq && SpawnTimer <= 0.f && WindUp(Sim, 0.45f)) { SeenDashSeq = P->DashSeq; LockedAngle = P->Angle; State = 1; StateTimer = 0.45f / Sim.Diff().EnemySpeed; } }
		else if (State == 1) { StateTimer -= Dt; Facing = LockedAngle; if (StateTimer <= 0.f) { State = 2; StateTimer = 0.24f; SimVel = OD::Dir(LockedAngle) * 1100.f * Sim.Diff().EnemySpeed; OnAttack(); } }
		else { SimPos += SimVel * Dt; StateTimer -= Dt; if (StateTimer <= 0.f) { State = 0; Sim.ReleaseAttackToken(this); } }
	}
	else if (TypeId == TEXT("clone"))
	{
		StateTimer -= Dt;
		if (State == 0) { SimPos += Delta / Dist * 70.f * Dt; Facing = A; if (StateTimer <= 0.f) { State = 1; StateTimer = 0.55f; OnTelegraph(0.55f); } }
		else if (State == 1) { if (StateTimer <= 0.f) { State = 2; StateTimer = 0.25f; SimVel = OD::Dir(Facing) * 1100.f; OnAttack(); } }
		else { SimPos += SimVel * Dt; if (StateTimer <= 0.f) { State = 0; StateTimer = 1.f + Sim.Rng().FRand(); } }
	}
	else if (TypeId == TEXT("enforcer"))
	{
		if (State == 0) { Facing = A; SimPos += Delta / Dist * Sp * Dt; Cooldown -= Dt * Fire; if (Cooldown <= 0.f && SpawnTimer <= 0.f) { State = 1; StateTimer = 0.75f; LockedAngle = A; OnTelegraph(0.75f); } }
		else if (State == 1) { StateTimer -= Dt; Facing = LockedAngle; if (StateTimer <= 0.f) { State = 2; StateTimer = 0.9f; SimVel = OD::Dir(LockedAngle) * 640.f * Sim.Diff().EnemySpeed; OnAttack(); } }
		else if (State == 2)
		{
			SimPos += SimVel * Dt; StateTimer -= Dt;
			const bool bWall = SimPos.X <= T.ArenaLeft + Radius + 1.f || SimPos.X >= T.ArenaRight - Radius - 1.f || SimPos.Y <= Radius + 4.f || SimPos.Y >= T.ArenaLength - Radius - 4.f;
			if (bWall || StateTimer <= 0.f)
			{
				State = 3; StateTimer = bWall ? 1.5f : 0.5f;
				if (bWall) { bFrontShield = false; for (int32 K = 0; K < 10; ++K) Sim.Shoot(SimPos, K * UE_TWO_PI / 10.f, 200.f, 0); } // stunned: the shield drops
			}
		}
		else { StateTimer -= Dt; if (StateTimer <= 0.f) { State = 0; Cooldown = 3.2f; bFrontShield = true; } }
	}
	else
	{
		// TODO port: warden, medic, miner, mirror, courier, treasure, spider, wraith, diver (see Docs/GDD.md section 5)
		Chase(Dt, Sp, To, 0.2f);
	}

	// stay on the roof
	SimPos.X = FMath::Clamp(SimPos.X, T.ArenaLeft + Radius, T.ArenaRight - Radius);
	if (SpawnTimer <= 0.f) SimPos.Y = FMath::Clamp(SimPos.Y, -60.f, T.ArenaLength + 60.f);
}

bool AOverdriveEnemy::ApplyDamage(float Damage, float Angle, bool bCrit, int32 Source, UOverdriveSimSubsystem& Sim)
{
	if (!bAlive) return false;
	if (bBubble) { bBubble = false; OnShieldPop(); return false; } // a bubble eats one hit
	HP -= Damage; Flash = 1.f;
	if (HP <= 0.f)
	{
		bAlive = false;
		Sim.ReleaseAttackToken(this);
		OnDeath(Angle, bMiniBoss);
		Sim.OnEnemyKilled(this, Angle, Source);
		return true;
	}
	SimPos += OD::Dir(Angle) * 16.f; // knock-back
	OnHitReact(Angle, bCrit);
	return false;
}

void AOverdriveEnemy::Explode(UOverdriveSimSubsystem& Sim)
{
	bAlive = false;
	Sim.ReleaseAttackToken(this);
	OnDeath(0.f, false);
	if (ANinjaPawn* P = Sim.GetPlayer())
		if (FVector2D::Distance(P->SimPos, SimPos) < 90.f + Sim.Tuning().PlayerRadius * 0.5f) P->Hurt(Sim);
	TArray<AOverdriveEnemy*> Others; // copied: a kill can spawn new enemies
	for (AOverdriveEnemy* O : Sim.GetEnemies()) Others.Add(O);
	for (AOverdriveEnemy* O : Others)
		if (O && O != this && O->bAlive && FVector2D::Distance(O->SimPos, SimPos) < 90.f + O->Radius)
			O->ApplyDamage(2.f, OD::AngleOf(O->SimPos - SimPos), false, 2, Sim);
}

void AOverdriveEnemy::SyncTransform(const FOverdriveTuning& T)
{
	const float Pop = SpawnTimer > 0.f ? 1.f - SpawnTimer / 0.45f : 1.f;
	SetActorLocationAndRotation(OD::ToWorld(SimPos, T, HoverHeight), FRotator(0.f, OD::AngleToYaw(Facing), 0.f));
	SetActorScale3D(FVector(FMath::Max(0.2f, Pop)));
	SetActorHiddenInGame(Visibility < 0.1f);
}
