#include "Player/NinjaPawn.h"
#include "Overdrive.h"
#include "Core/OverdriveSettings.h"
#include "Core/OverdriveSimSubsystem.h"
#include "Enemies/OverdriveEnemy.h"
#include "Components/CapsuleComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "GameFramework/SpringArmComponent.h"
#include "GameFramework/PlayerController.h"
#include "Camera/CameraComponent.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "InputAction.h"
#include "InputMappingContext.h"
#include "InputActionValue.h"
#include "Engine/LocalPlayer.h"
#include "Core/OverdrivePlaceholder.h"

ANinjaPawn::ANinjaPawn()
{
	PrimaryActorTick.bCanEverTick = false; // the simulation subsystem steps the hero

	Capsule = CreateDefaultSubobject<UCapsuleComponent>(TEXT("Capsule"));
	Capsule->InitCapsuleSize(45.f, 90.f);
	Capsule->SetCollisionProfileName(TEXT("NoCollision")); // gameplay collision is the simulation's job
	RootComponent = Capsule;

	Body = CreateDefaultSubobject<USkeletalMeshComponent>(TEXT("Body"));
	Body->SetupAttachment(Capsule);
	Body->SetRelativeLocation(FVector(0.f, 0.f, -90.f));
	Body->SetRelativeRotation(FRotator(0.f, -90.f, 0.f)); // Mixamo/Manny meshes face +Y
	Body->SetCollisionProfileName(TEXT("NoCollision"));
	Placeholder = OD::MakePlaceholder(this, Capsule);

	CameraArm = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraArm"));
	CameraArm->SetupAttachment(Capsule);
	CameraArm->SetUsingAbsoluteRotation(true); // the camera keeps looking down the train, not where the hero faces
	CameraArm->SetRelativeRotation(FRotator(-58.f, 0.f, 0.f));
	CameraArm->TargetArmLength = 1500.f;
	CameraArm->bDoCollisionTest = false;
	CameraArm->bEnableCameraLag = true;
	CameraArm->CameraLagSpeed = 8.f;

	Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));
	Camera->SetupAttachment(CameraArm);
	Camera->FieldOfView = 60.f;

}

void ANinjaPawn::BeginPlay()
{
	Super::BeginPlay();
	LoadWeapon();
	const FOverdriveTuning& T = UOverdriveSettings::T();
	OD::SetupPlaceholder(Placeholder, Body, T.PlayerRadius * T.UnitScale, -90.f + T.PlayerRadius * T.UnitScale, FLinearColor(0.f, 0.95f, 1.f));
	if (UOverdriveSimSubsystem* Sim = GetWorld()->GetSubsystem<UOverdriveSimSubsystem>()) Sim->SetPlayer(this);
}

void ANinjaPawn::LoadWeapon()
{
	if (UDataTable* DT = UOverdriveSettings::Get().Weapons.LoadSynchronous())
	{
		if (const FOverdriveWeaponRow* Row = DT->FindRow<FOverdriveWeaponRow>(WeaponId, TEXT("NinjaPawn")))
		{
			Weapon = *Row;
			return;
		}
		UE_LOG(LogOverdrive, Warning, TEXT("Weapon %s is not in DT_Weapons"), *WeaponId.ToString());
	}
	// the CYBER KATANA, if no table is set up yet
	Weapon.Family = TEXT("arc"); Weapon.Damage = 1.f; Weapon.DashSpeed = 1450.f; Weapon.Charges = 2;
	Weapon.CritChance = 0.15f; Weapon.CritMultiplier = 2.f; Weapon.HeatPerDash = 20.f; Weapon.Reach = 6.f;
}

void ANinjaPawn::ResetForRun(UOverdriveSimSubsystem& Sim)
{
	const FOverdriveTuning& T = Sim.Tuning();
	LoadWeapon();
	const FOverdriveDifficultyRow& D = Sim.Diff();
	MaxShields = FMath::Max(2, T.BaseShields + UpgShield + D.PlayerShields);
	Shields = MaxShields;
	MaxCharges = FMath::Max(1, Weapon.Charges);
	Charges = MaxCharges;
	RechargeTime = FMath::Max(0.3f, T.BaseRecharge - UpgCool * 0.04f);
	ParryWindowMax = FMath::Max(0.08f, T.ParryWindow + UpgParry * 0.025f + D.ParryWindowBonus) + (WeaponId == TEXT("tessen") ? 0.05f : 0.f);
	HeatCool = T.HeatCooling + UpgHeat * 3.f;
	DamageMul = 1.f + UpgDamage * 0.15f;
	SimPos = FVector2D((T.ArenaLeft + T.ArenaRight) * 0.5f, T.ArenaLength * 0.62f);
	SimVel = FVector2D::ZeroVector;
	DashTime = ParryTime = Lock = Heat = RechargeTimer = DodgeCooldown = WallRunTime = 0.f;
	IFrames = 1.f; Angle = Facing = -UE_HALF_PI; bBounced = false; DashSeq = 0;
	bHasPendingSlash = bHasPendingDodge = bPendingOverdrive = false;
	SyncTransform(T);
}

bool ANinjaPawn::IsHot() const { return Heat >= UOverdriveSettings::T().HotHeat; }

float ANinjaPawn::HitRadius() const
{
	const FOverdriveTuning& T = UOverdriveSettings::T();
	return T.PlayerRadius + (IsDashing() ? T.DashHitPad + Weapon.Reach : 0.f);
}

// ------------------------------------------------------------------ the step
void ANinjaPawn::SimStep(float Dt, UOverdriveSimSubsystem& Sim)
{
	const FOverdriveTuning& T = Sim.Tuning();
	const bool bOD = Sim.IsOverdriveActive();

	if (bHasPendingSlash) { bHasPendingSlash = false; Slash(PendingSlash, Sim); }
	if (bHasPendingDodge) { bHasPendingDodge = false; Dodge(PendingDodge, Sim); }
	if (bPendingOverdrive) { bPendingOverdrive = false; StartOverdrive(Sim); }

	const bool bDashing = DashTime > 0.f;
	if (DodgeCooldown > 0.f) DodgeCooldown -= Dt;
	if (IFrames > 0.f) IFrames -= Dt;
	if (ParryTime > 0.f) ParryTime -= Dt;
	if (DashTime > 0.f) DashTime -= Dt;
	if (Lock > 0.f) Lock -= Dt;
	if (WallRunTime > 0.f) WallRunTime -= Dt;
	Heat = FMath::Max(0.f, Heat - HeatCool * Dt);

	SimPos += SimVel * Dt;
	const float K = FMath::Pow(T.Friction, Dt); // glide to a stop after the dash
	SimVel *= K;
	Speed = SimVel.Size();

	// face: the dash direction, else the movement, else the nearest enemy
	if (bDashing) Facing = Angle;
	else
	{
		float Want = Facing;
		if (Speed > 60.f) Want = OD::AngleOf(SimVel);
		else if (const AOverdriveEnemy* E = Sim.NearestEnemy(SimPos, 420.f)) Want = OD::AngleOf(E->SimPos - SimPos);
		Facing += OD::AngDiff(Want, Facing) * (1.f - FMath::Exp(-(Speed > 60.f ? 14.f : 6.f) * Dt));
	}

	// charges
	if (Charges < MaxCharges) { RechargeTimer -= Dt; if (RechargeTimer <= 0.f) { ++Charges; RechargeTimer = RechargeTime; } }
	if (bOD) Charges = MaxCharges;

	// the roof edges: bounce (a bounced dash always crits and breaks shields)
	bool bWall = false;
	const float R = T.PlayerRadius;
	if (SimPos.X < T.ArenaLeft + R) { SimPos.X = T.ArenaLeft + R; SimVel.X = FMath::Abs(SimVel.X) * T.WallRestitution; bWall = true; }
	else if (SimPos.X > T.ArenaRight - R) { SimPos.X = T.ArenaRight - R; SimVel.X = -FMath::Abs(SimVel.X) * T.WallRestitution; bWall = true; }
	if (SimPos.Y < R + 4.f) { SimPos.Y = R + 4.f; SimVel.Y = FMath::Abs(SimVel.Y) * T.WallRestitution; bWall = true; }
	else if (SimPos.Y > T.ArenaLength - R - 4.f) { SimPos.Y = T.ArenaLength - R - 4.f; SimVel.Y = -FMath::Abs(SimVel.Y) * T.WallRestitution; bWall = true; }

	// wall run: a dash along a rail
	if (bDashing && WallRunTime <= 0.f && (SimPos.X <= T.ArenaLeft + R + 3.f || SimPos.X >= T.ArenaRight - R - 3.f) && FMath::Abs(SimVel.Y) > FMath::Abs(SimVel.X) * 1.35f)
	{
		WallRunTime = 0.55f; bBounced = true; DashTime = FMath::Max(DashTime, 0.22f);
	}
	if (bWall && bDashing)
	{
		bBounced = true; Angle = OD::AngleOf(SimVel); ++DashSeq;
		OnWallBounce(OD::ToWorld(SimPos, T));
	}
}

// ------------------------------------------------------------------ verbs
void ANinjaPawn::Slash(float A, UOverdriveSimSubsystem& Sim)
{
	const bool bOD = Sim.IsOverdriveActive();
	if (Lock > 0.f || (!bOD && Charges <= 0)) return;
	const FOverdriveTuning& T = Sim.Tuning();
	SimVel = OD::Dir(A) * Weapon.DashSpeed;
	DashTime = T.DashTime;
	ParryTime = ParryWindowMax;
	IFrames = FMath::Max(IFrames, T.DashIFrames);
	bBounced = false;
	if (!bOD) --Charges;
	RechargeTimer = RechargeTime;
	Angle = A; ++DashSeq;
	Heat += Weapon.HeatPerDash * (bOD ? 0.3f : 1.f);
	if (Heat >= 100.f && !bOD) { Lock = T.OverheatLock; Heat = T.OverheatResetHeat; OnOverheat(); }
	OnSlash(A, bOD);
}

void ANinjaPawn::Dodge(float A, UOverdriveSimSubsystem& Sim)
{
	if (DodgeCooldown > 0.f) return;
	const FOverdriveTuning& T = Sim.Tuning();
	SimVel = OD::Dir(A) * T.DodgeSpeed;
	IFrames = FMath::Max(IFrames, T.DodgeIFrames);
	DodgeCooldown = T.DodgeCooldown;
	Sim.AddStyle(EOverdriveStyle::Dodge, 12.f);
	OnDodge(A);
}

void ANinjaPawn::StartOverdrive(UOverdriveSimSubsystem& Sim)
{
	if (Sim.IsOverdriveActive() || Sim.RunRef().Overdrive < 100.f) return;
	const FOverdriveTuning& T = Sim.Tuning();
	float Duration = T.OverdriveDuration;
	if (Shields == 1) { Duration += 1.5f; Shields = 2; } // the last shield: longer, and one shield back
	Sim.BeginOverdrive(Duration); // empties the meter and starts the timer
	Charges = MaxCharges; Heat = 0.f; Lock = 0.f;
	Sim.AddHitStop(T.HitStopOverdrive); Sim.SlowMotion(0.6f, 0.3f);
	// every shot on screen flies back; enemies nearby lose their shields and take 2
	for (FOverdriveBullet& B : Sim.GetBullets()) if (B.bAlive && !B.bReflected) { B.bReflected = true; B.Vel *= -1.6f; }
	TArray<AOverdriveEnemy*> Near; // copied: a kill can spawn new enemies (splitters)
	for (AOverdriveEnemy* E : Sim.GetEnemies()) Near.Add(E);
	for (AOverdriveEnemy* E : Near)
	{
		if (!E || !E->bAlive) continue;
		if (FVector2D::Distance(E->SimPos, SimPos) < T.OverdriveBlastRadius)
		{
			E->bFrontShield = false; E->bBubble = false;
			E->ApplyDamage(2.f, OD::AngleOf(E->SimPos - SimPos), false, 1, Sim);
		}
	}
	OnOverdriveStart();
}

// ------------------------------------------------------------------ combat
float ANinjaPawn::CalcDamage(UOverdriveSimSubsystem& Sim, bool& bOutCrit)
{
	const bool bOD = Sim.IsOverdriveActive();
	const float Spd = SimVel.Size();
	const float Chance = Weapon.CritChance + FMath::Clamp((Spd - 400.f) / 1000.f, 0.f, 1.f) * 0.25f + (IsHot() ? 0.1f : 0.f) + (bOD ? 0.2f : 0.f);
	bOutCrit = ParryTime > 0.f || bBounced || Sim.Rng().FRand() < Chance;
	float D = Weapon.Damage * DamageMul * (IsHot() ? 1.25f : 1.f) * (bOD ? 2.f : 1.f);
	if (bOutCrit) D *= Weapon.CritMultiplier;
	return D;
}

void ANinjaPawn::OnBladeHit(UOverdriveSimSubsystem& Sim, bool bCrit)
{
	const FOverdriveTuning& T = Sim.Tuning();
	Charges = FMath::Min(MaxCharges, Charges + 1);
	DashTime = FMath::Max(DashTime, 0.12f);
	Sim.AddHitStop(bCrit ? T.HitStopCrit : T.HitStopHit);
}

void ANinjaPawn::HitEnemy(AOverdriveEnemy* E, UOverdriveSimSubsystem& Sim)
{
	if (!E || E->LastHitSeq == DashSeq) return;
	E->LastHitSeq = DashSeq;
	const FOverdriveTuning& T = Sim.Tuning();
	const bool bPierce = WeaponId == TEXT("spear") || WeaponId == TEXT("drill");

	// a front shield stops a plain dash (a bounce, the parry window, heat 75+, Overdrive or a spear break it)
	if (E->bFrontShield)
	{
		const bool bFront = E->IsFacing(SimPos);
		if (bFront && !(ParryTime > 0.f || bBounced || IsHot() || Sim.IsOverdriveActive() || bPierce))
		{
			SimVel *= -0.8f; Charges = MaxCharges; Sim.AddHitStop(0.045f);
			OnBlocked(OD::ToWorld(E->SimPos, T));
			return;
		}
		E->bFrontShield = false;
	}
	bool bCrit = false;
	const float D = CalcDamage(Sim, bCrit);
	const float A = SimVel.IsNearlyZero() ? Angle : OD::AngleOf(SimVel);
	const bool bKilled = E->ApplyDamage(D, A, bCrit, 0, Sim);
	OnBladeHit(Sim, bCrit);
	if (bKilled) Sim.AddHitStop(T.HitStopKill);
	if (!bPierce && !bKilled && E->bAlive) SimVel *= -0.45f; // bounce back off a survivor
	OnBladeHitFX(OD::ToWorld(E->SimPos, T, 60.f), bCrit, bKilled);
}

void ANinjaPawn::ParryBullet(FOverdriveBullet& B, UOverdriveSimSubsystem& Sim)
{
	const FOverdriveTuning& T = Sim.Tuning();
	const bool bPerfect = ParryTime > 0.f;
	B.bReflected = true; B.Vel *= -1.8f; B.Damage = bPerfect ? 2.f : 1.4f; if (B.Kind == 2) B.Kind = 0;
	Sim.AddCombo(bPerfect ? 2 : 1);
	Sim.AddScore(bPerfect ? 500.f : 200.f);
	Sim.AddOverdrive(bPerfect ? 18.f : 8.f);
	Charges = MaxCharges;
	Sim.AddStyle(bPerfect ? EOverdriveStyle::Perfect : EOverdriveStyle::Parry, bPerfect ? 70.f : 35.f);
	if (bPerfect) { Sim.AddHitStop(T.HitStopPerfectParry); Sim.AddSkill(0.03f); }
	OnParry(OD::ToWorld(B.Pos, T, 60.f), bPerfect);
}

void ANinjaPawn::Graze(FOverdriveBullet& B, UOverdriveSimSubsystem& Sim)
{
	B.bGrazed = true;
	Sim.AddScore(100.f); Sim.AddOverdrive(5.f); Sim.AddStyle(EOverdriveStyle::Graze, 15.f);
	OnGraze(OD::ToWorld(B.Pos, Sim.Tuning(), 60.f));
}

bool ANinjaPawn::Hurt(UOverdriveSimSubsystem& Sim)
{
	const FOverdriveTuning& T = Sim.Tuning();
	if (IFrames > 0.f || (DashTime > 0.f && DashTime > T.DashTime - T.DashIFrames) || Sim.IsOverdriveActive()) return false;
	--Shields; IFrames = T.HurtIFrames; Heat = FMath::Max(0.f, Heat - T.HurtHeatLoss);
	Sim.HurtStyle(); Sim.AddSkill(Sim.DifficultyIndex() >= 1 ? -0.06f : -0.12f); Sim.AddHitStop(T.HitStopHurt);
	OnHurt(Shields);
	if (Shields <= 0) { OnDeath(); Sim.FailRun(); }
	return true;
}

void ANinjaPawn::SyncTransform(const FOverdriveTuning& T)
{
	SetActorLocationAndRotation(OD::ToWorld(SimPos, T, 90.f), FRotator(0.f, OD::AngleToYaw(Facing), 0.f));
}

// ------------------------------------------------------------------ input
// Mouse / touch: press and drag, release to dash along the drag; a tap (short drag) dashes toward the tapped spot.
// Gamepad: left stick aims, A dashes, B dodges, RB / Space = Overdrive.
void ANinjaPawn::EnsureInput()
{
	if (!SlashAction) { SlashAction = NewObject<UInputAction>(this, TEXT("IA_Slash")); SlashAction->ValueType = EInputActionValueType::Boolean; }
	if (!AimAction) { AimAction = NewObject<UInputAction>(this, TEXT("IA_Aim")); AimAction->ValueType = EInputActionValueType::Axis2D; }
	if (!DodgeAction) { DodgeAction = NewObject<UInputAction>(this, TEXT("IA_Dodge")); DodgeAction->ValueType = EInputActionValueType::Boolean; }
	if (!OverdriveAction) { OverdriveAction = NewObject<UInputAction>(this, TEXT("IA_Overdrive")); OverdriveAction->ValueType = EInputActionValueType::Boolean; }
	if (!InputContext)
	{
		InputContext = NewObject<UInputMappingContext>(this, TEXT("IMC_Ninja"));
		InputContext->MapKey(SlashAction, EKeys::LeftMouseButton);
		InputContext->MapKey(SlashAction, EKeys::TouchKeys[0]);
		InputContext->MapKey(SlashAction, EKeys::Gamepad_FaceButton_Bottom);
		InputContext->MapKey(AimAction, EKeys::Gamepad_Left2D);
		InputContext->MapKey(DodgeAction, EKeys::RightMouseButton);
		InputContext->MapKey(DodgeAction, EKeys::Gamepad_FaceButton_Right);
		InputContext->MapKey(OverdriveAction, EKeys::SpaceBar);
		InputContext->MapKey(OverdriveAction, EKeys::Gamepad_RightShoulder);
	}
}

void ANinjaPawn::NotifyControllerChanged()
{
	Super::NotifyControllerChanged();
	EnsureInput();
	if (APlayerController* PC = Cast<APlayerController>(Controller))
	{
		PC->bShowMouseCursor = true;
		if (UEnhancedInputLocalPlayerSubsystem* Sub = ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(PC->GetLocalPlayer()))
		{
			Sub->AddMappingContext(InputContext, 0);
		}
	}
	if (UOverdriveSimSubsystem* Sim = GetWorld()->GetSubsystem<UOverdriveSimSubsystem>()) Sim->SetPlayer(this);
}

void ANinjaPawn::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
	Super::SetupPlayerInputComponent(PlayerInputComponent);
	EnsureInput();
	if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))
	{
		EIC->BindAction(SlashAction, ETriggerEvent::Started, this, &ANinjaPawn::OnSlashPressed);
		EIC->BindAction(SlashAction, ETriggerEvent::Completed, this, &ANinjaPawn::OnSlashReleased);
		EIC->BindAction(AimAction, ETriggerEvent::Triggered, this, &ANinjaPawn::OnAim);
		EIC->BindAction(AimAction, ETriggerEvent::Completed, this, &ANinjaPawn::OnAim);
		EIC->BindAction(DodgeAction, ETriggerEvent::Started, this, &ANinjaPawn::OnDodgeInput);
		EIC->BindAction(OverdriveAction, ETriggerEvent::Started, this, &ANinjaPawn::OnOverdriveInput);
	}
}

bool ANinjaPawn::PointerOnRoof(FVector2D& OutPlane) const
{
	const APlayerController* PC = Cast<APlayerController>(Controller);
	if (!PC) return false;
	float X = 0.f, Y = 0.f; bool bTouch = false;
	PC->GetInputTouchState(ETouchIndex::Touch1, X, Y, bTouch);
	if (!bTouch && !PC->GetMousePosition(X, Y)) return false;
	FVector WorldPos, WorldDir;
	if (!PC->DeprojectScreenPositionToWorld(X, Y, WorldPos, WorldDir)) return false;
	const FOverdriveTuning& T = UOverdriveSettings::T();
	if (FMath::Abs(WorldDir.Z) < 1e-3f) return false;
	const float Dist = (T.RoofZ - WorldPos.Z) / WorldDir.Z;
	OutPlane = OD::FromWorld(WorldPos + WorldDir * Dist, T);
	return true;
}

void ANinjaPawn::OnSlashPressed(const FInputActionValue& Value)
{
	bPressOnRoof = PointerOnRoof(PressPlane);
}

void ANinjaPawn::OnSlashReleased(const FInputActionValue& Value)
{
	if (StickAim.SizeSquared() > 0.09f) { RequestSlash(FMath::Atan2(-StickAim.Y, StickAim.X)); return; } // stick up = up the screen
	FVector2D ReleasePlane;
	if (!PointerOnRoof(ReleasePlane)) { RequestSlash(Facing); return; }
	const FVector2D Drag = ReleasePlane - PressPlane;
	if (bPressOnRoof && Drag.Size() > 24.f) RequestSlash(OD::AngleOf(Drag)); // a drag: dash along it
	else RequestSlash(OD::AngleOf(ReleasePlane - SimPos));                  // a tap: dash toward the spot
}

void ANinjaPawn::OnAim(const FInputActionValue& Value) { StickAim = Value.Get<FVector2D>(); }

void ANinjaPawn::OnDodgeInput(const FInputActionValue& Value)
{
	const float A = StickAim.SizeSquared() > 0.09f ? FMath::Atan2(-StickAim.Y, StickAim.X) : Facing + UE_PI;
	RequestDodge(A);
}

void ANinjaPawn::OnOverdriveInput(const FInputActionValue& Value) { RequestOverdrive(); }
