#include "Bosses/OverdriveBoss.h"
#include "Overdrive.h"
#include "Core/OverdriveSimSubsystem.h"
#include "Core/OverdriveSettings.h"
#include "Player/NinjaPawn.h"
#include "Components/SceneComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Core/OverdrivePlaceholder.h"

AOverdriveBoss::AOverdriveBoss()
{
	PrimaryActorTick.bCanEverTick = false; // stepped by UOverdriveSimSubsystem
	Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
	RootComponent = Root;
	Body = CreateDefaultSubobject<USkeletalMeshComponent>(TEXT("Body"));
	Body->SetupAttachment(Root);
	Body->SetCollisionProfileName(TEXT("NoCollision"));
	Placeholder = OD::MakePlaceholder(this, Root);
}

void AOverdriveBoss::InitBoss(FName InId, const FOverdriveBossRow& Row, int32 InLevel, UOverdriveSimSubsystem& Sim)
{
	const FOverdriveTuning& T = Sim.Tuning();
	const FOverdriveDifficultyRow& D = Sim.Diff();
	SimRef = &Sim;
	BossId = InId; Level = FMath::Max(1, InLevel);
	Radius = Row.Radius > 0.f ? Row.Radius : 44.f;
	MaxHP = HP = (Row.BaseHP > 0.f ? Row.BaseHP : 120.f) * D.BossHP * (1.f + (Level - 1) * 0.35f);
	Phase2At = Row.Phase2AtHPPercent > 0.f ? Row.Phase2AtHPPercent / 100.f : -1.f;
	Phase3At = Row.Phase3AtHPPercent > 0.f ? Row.Phase3AtHPPercent / 100.f : -1.f;
	if (Parts.Num() == 0) // parts from the table, spread around the body (a Blueprint child can lay them out itself)
	{
		for (int32 i = 0; i < Row.PartNames.Num(); ++i)
		{
			FOverdriveBossPart P;
			P.Name = Row.PartNames[i];
			const float A = UE_TWO_PI * i / FMath::Max(1, Row.PartNames.Num()) + UE_HALF_PI;
			P.Offset = OD::Dir(A) * (Radius + 34.f);
			P.Radius = 20.f;
			P.HP = Row.PartBaseHP.IsValidIndex(i) ? Row.PartBaseHP[i] : 16.f;
			Parts.Add(P);
		}
	}
	for (FOverdriveBossPart& P : Parts) { P.MaxHP = P.HP = P.HP * D.BossHP * (1.f + (Level - 1) * 0.25f); P.bAlive = true; }
	Home = FVector2D((T.ArenaLeft + T.ArenaRight) * 0.5f, T.ArenaLength * HomeY);
	SimPos = FVector2D(Home.X, -140.f);
	Phase = 1; Enter = 0.f; Dying = 0.f; Stagger = 0.f; Age = 0.f; Weakpoint = 0.f;
	OD::SetupPlaceholder(Placeholder, Body, Radius * T.UnitScale, 0.f, FLinearColor(1.f, 0.1f, 0.8f));
}

int32 AOverdriveBoss::PartsAlive() const
{
	int32 N = 0; for (const FOverdriveBossPart& P : Parts) if (P.bAlive) ++N; return N;
}

void AOverdriveBoss::SimStep(float Dt, UOverdriveSimSubsystem& Sim)
{
	if (Dying > 0.f) { Dying -= Dt; if (Dying <= 0.f) { OnBossDeath(); Sim.OnBossKilled(this); } return; }
	if (Enter < 1.f)
	{
		Enter = FMath::Min(1.f, Enter + Dt / 2.2f);
		SimPos.Y = FMath::Lerp(-140.f, Home.Y, 1.f - FMath::Pow(1.f - Enter, 3.f));
	}
	else
	{
		Age += Dt;
		if (Flash > 0.f) Flash -= Dt * 5.f;
		if (WeakpointCooldown > 0.f) WeakpointCooldown -= Dt;
		if (ZanCooldown > 0.f) ZanCooldown -= Dt;
		if (HitCooldown > 0.f) HitCooldown -= Dt;
		if (Stagger > 0.f) { Stagger -= Dt; }
		else
		{
			if (bWeakpointOn) Weakpoint += (Phase >= 2 ? 1.6f : 1.1f) * Dt;
			// phases by HP (bosses whose phase comes from their parts set Phase themselves)
			const float Frac = HP / FMath::Max(1.f, MaxHP);
			const int32 Want = (Phase3At > 0.f && Frac <= Phase3At) ? 3 : (Phase2At > 0.f && Frac <= Phase2At) ? 2 : 1;
			if (Want > Phase) { Phase = Want; OnPhaseChanged(Phase); }
			TickAttacks(Dt);
		}
	}
	for (FOverdriveBossPart& P : Parts) { P.Pos = SimPos + P.Offset; if (P.HitCooldown > 0.f) P.HitCooldown -= Dt; }
}

void AOverdriveBoss::TickAttacks_Implementation(float Dt)
{
	UOverdriveSimSubsystem* Sim = SimRef;
	ANinjaPawn* P = Sim ? Sim->GetPlayer() : nullptr;
	if (!P) return;
	// drift around home
	SimPos.X = Home.X + FMath::Sin(Age * 0.45f) * 60.f;
	SimPos.Y = Home.Y + FMath::Sin(Age * 1.3f) * 6.f;
	const float A = OD::AngleOf(P->SimPos - SimPos);
	Facing = A;
	const float Fast = Phase >= 3 ? 0.6f : Phase >= 2 ? 0.8f : 1.f;
	AttackTimer -= Dt;
	if (AttackTimer <= 0.f) // aimed burst of 3 (5 in phase 3)
	{
		AttackTimer = 1.6f * Fast;
		const int32 N = Phase >= 3 ? 2 : 1;
		for (int32 K = -N; K <= N; ++K) Sim->Shoot(SimPos, A + K * 0.18f, 300.f, 0);
	}
	RingTimer -= Dt;
	if (RingTimer <= 0.f) // a ring (spiral offset in phase 2+)
	{
		RingTimer = 4.f * Fast;
		const int32 N = Phase >= 2 ? 14 : 10;
		for (int32 K = 0; K < N; ++K) Sim->Shoot(SimPos, K * UE_TWO_PI / N + (Phase >= 2 ? Age : 0.f), 200.f, 1);
	}
}

void AOverdriveBoss::Collide(UOverdriveSimSubsystem& Sim)
{
	ANinjaPawn* P = Sim.GetPlayer();
	if (!P || !IsFighting()) return;
	const float HitR = P->HitRadius();
	const bool bDash = P->IsDashing();
	for (int32 i = 0; i < Parts.Num(); ++i)
	{
		FOverdriveBossPart& Part = Parts[i];
		if (!Part.bAlive || !bDash || Part.LastHitSeq == P->DashSeq || Part.HitCooldown > 0.f) continue;
		if (FVector2D::Distance(P->SimPos, Part.Pos) < HitR + Part.Radius)
		{
			Part.LastHitSeq = P->DashSeq; Part.HitCooldown = 0.3f;
			bool bCrit = false; const float D = P->CalcDamage(Sim, bCrit);
			HitPart(i, D, Sim); P->OnBladeHit(Sim, bCrit);
		}
	}
	const float Dist = FVector2D::Distance(P->SimPos, SimPos);
	if (Dist < HitR + Radius)
	{
		if (bDash)
		{
			if (LastHitSeq != P->DashSeq && HitCooldown <= 0.f)
			{
				LastHitSeq = P->DashSeq; HitCooldown = 0.3f;
				bool bCrit = false; const float D = P->CalcDamage(Sim, bCrit);
				HitBody(D, P->SimPos, true, Sim); P->OnBladeHit(Sim, bCrit);
				const float Away = OD::AngleOf(P->SimPos - SimPos); P->SimVel = OD::Dir(Away) * P->SimVel.Size() * 0.5f;
			}
		}
		else if (P->Hurt(Sim)) P->SimVel = OD::Dir(OD::AngleOf(P->SimPos - SimPos)) * 700.f;
		const float Push = Radius + Sim.Tuning().PlayerRadius * 0.6f;
		if (Dist < Push) P->SimPos = SimPos + OD::Dir(OD::AngleOf(P->SimPos - SimPos)) * Push;
	}
}

void AOverdriveBoss::HitPart(int32 Index, float Damage, UOverdriveSimSubsystem& Sim)
{
	if (!Parts.IsValidIndex(Index) || !Parts[Index].bAlive) return;
	FOverdriveBossPart& Part = Parts[Index];
	Part.HP -= Damage; Sim.AddStyle(EOverdriveStyle::BossHit, 18.f);
	if (Part.HP <= 0.f)
	{
		Part.bAlive = false;
		Sim.AddHitStop(Sim.Tuning().HitStopPartBreak);
		OnPartBroken(Part.Name);
	}
}

void AOverdriveBoss::HitBody(float Damage, const FVector2D& From, bool bMelee, UOverdriveSimSubsystem& Sim)
{
	if (!IsFighting()) return;
	ANinjaPawn* P = Sim.GetPlayer();
	if (bShield)
	{
		if (bMelee && P) { P->SimVel *= -0.8f; P->Charges = P->MaxCharges; Sim.AddHitStop(0.05f); }
		return;
	}
	float Mul = PartsAlive() > 0 ? ArmoredBodyMul : 1.f;
	bool bWeak = false;
	if (bWeakpointOn && WeakpointCooldown <= 0.f && FMath::Abs(OD::AngDiff(OD::AngleOf(From - SimPos), Weakpoint)) < 0.85f)
	{
		Mul *= 3.f; Stagger = 2.f; ZanTaps = 0; WeakpointCooldown = 3.5f; Weakpoint += UE_PI; bWeak = true;
		Sim.AddStyle(EOverdriveStyle::Weakpoint, 90.f); Sim.AddHitStop(0.11f);
		OnStaggered();
	}
	if (Stagger > 0.f && !bWeak) Mul *= 1.25f;
	HP -= Damage * Mul; Flash = 1.f;
	if (bMelee && !bWeak) Sim.AddStyle(EOverdriveStyle::BossHit, 18.f);
	Sim.AddOverdrive(2.f);
	OnBossHit(OD::ToWorld(SimPos, Sim.Tuning(), HoverHeight), bWeak);
	if (HP <= 0.f) Kill(Sim);
}

bool AOverdriveBoss::ZandatsuTap(FVector2D PlanePos)
{
	UOverdriveSimSubsystem* Sim = SimRef;
	if (!Sim || Stagger <= 0.f || Dying > 0.f || bShield) return false;
	if (FVector2D::Distance(PlanePos, SimPos) > Radius + 110.f) return false;
	if (ZanCooldown > 0.f || ZanTaps >= 8) return true;
	ZanCooldown = 0.07f; ++ZanTaps;
	ANinjaPawn* P = Sim->GetPlayer();
	HP -= (P ? P->Weapon.Damage : 1.f) * 0.42f; Flash = 1.f;
	Sim->AddScore(150.f); Sim->AddCombo(1); Sim->AddStyle(EOverdriveStyle::Zandatsu, 22.f);
	if (HP <= 0.f) Kill(*Sim);
	return true;
}

void AOverdriveBoss::Kill(UOverdriveSimSubsystem& Sim)
{
	if (Dying > 0.f) return;
	Dying = 2.2f; Stagger = 0.f;
	Sim.SlowMotion(1.8f, 0.25f); Sim.AddHitStop(Sim.Tuning().HitStopBossKill);
	Sim.AddScore(5000.f * Level); Sim.AddOverdrive(40.f);
	for (FOverdriveBullet& B : Sim.GetBullets()) B.bAlive = false;
}

void AOverdriveBoss::SyncTransform(const FOverdriveTuning& T)
{
	SetActorLocationAndRotation(OD::ToWorld(SimPos, T, HoverHeight), FRotator(0.f, OD::AngleToYaw(Facing), 0.f));
}
