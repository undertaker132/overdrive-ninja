// Shared types and the tuning numbers of the web build (v130.0).
// Gameplay runs in GAME PIXELS on a flat 2D plane, exactly like the web build, so every number in the
// DataTables and the GDD can be used as is. OD::ToWorld / OD::DirToWorld turn the plane into Unreal space.
#pragma once

#include "CoreMinimal.h"
#include "OverdriveTypes.generated.h"

/** Every tunable of the core loop, with the web build's values as defaults (edit them in Project Settings > Overdrive). */
USTRUCT(BlueprintType)
struct OVERDRIVE_API FOverdriveTuning
{
	GENERATED_BODY()

	// ---- space ----
	/** Centimeters per game pixel. 2.5 makes the 340 px roof 8.5 m wide and the hero's 18 px radius 45 cm. */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Space") float UnitScale = 2.5f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Space") float ArenaLeft = 40.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Space") float ArenaRight = 380.f;
	/** Length of the playable roof along the train, in px (the web view is 760-910 px tall). */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Space") float ArenaLength = 900.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Space") float RoofZ = 0.f;

	// ---- player ----
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float PlayerRadius = 18.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") int32 BaseShields = 3;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float DashTime = 0.24f;
	/** Only the start of a dash is safe (web v37 rule). */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float DashIFrames = 0.12f;
	/** Velocity multiplier per second after a dash (v *= Friction^dt). */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float Friction = 0.004f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float WallRestitution = 0.92f;
	/** Extra hit radius while dashing (x reach), plus the weapon's Reach. */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float DashHitPad = 22.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float BaseRecharge = 0.66f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float ParryWindow = 0.15f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float GrazePad = 22.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float HeatCooling = 12.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float HotHeat = 75.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float OverheatLock = 1.3f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float OverheatResetHeat = 62.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float HurtIFrames = 1.25f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float HurtHeatLoss = 30.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float DodgeSpeed = 640.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float DodgeIFrames = 0.26f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Player") float DodgeCooldown = 1.05f;

	// ---- overdrive, combo ----
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Overdrive") float OverdriveDuration = 5.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Overdrive") float OverdriveBlastRadius = 260.f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Overdrive") float ComboWindow = 3.4f;

	// ---- hit-stop (seconds of frozen simulation) ----
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopHit = 0.025f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopCrit = 0.05f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopKill = 0.07f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopPerfectParry = 0.07f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopHurt = 0.08f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopPartBreak = 0.1f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopExecution = 0.12f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopOverdrive = 0.12f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "HitStop") float HitStopBossKill = 0.2f;

	// ---- the director ----
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Director") int32 MaxEnemies = 22;
	/** Attack tokens: how many enemies may wind up an attack at once (ROOKIE or beside a boss / RONIN-SAMURAI / above). */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Director") int32 TokensLow = 2;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Director") int32 TokensMid = 3;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Director") int32 TokensHigh = 4;
};

/** A hostile or reflected shot. Shots are plain data (hundreds of them), drawn by AOverdriveBulletView. */
USTRUCT(BlueprintType)
struct OVERDRIVE_API FOverdriveBullet
{
	GENERATED_BODY()

	UPROPERTY(BlueprintReadOnly, Category = "Bullet") FVector2D Pos = FVector2D::ZeroVector;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") FVector2D Vel = FVector2D::ZeroVector;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") float Radius = 6.f;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") float Damage = 1.f;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") float Age = 0.f;
	/** 0 normal (r 6), 1 big (r 10), 2 homing (r 8), 3 slow orb, 4 sniper needle (r 4). */
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") uint8 Kind = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") bool bReflected = false;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") bool bGrazed = false;
	UPROPERTY(BlueprintReadOnly, Category = "Bullet") bool bAlive = true;
};

/** Everything a run counts. */
USTRUCT(BlueprintType)
struct OVERDRIVE_API FOverdriveRunStats
{
	GENERATED_BODY()

	UPROPERTY(BlueprintReadOnly, Category = "Run") int64 Score = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 Combo = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") float ComboTimer = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 MaxCombo = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 Kills = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 HitsTaken = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 PerfectParries = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 Grazes = 0;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 Credits = 0;
	/** Overdrive meter 0..100 and the time left of an active Overdrive. */
	UPROPERTY(BlueprintReadOnly, Category = "Run") float Overdrive = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "Run") float OverdriveTime = 0.f;
	/** Style points 0..1000 and the rank 0..6 (D C B A S SS SSS). */
	UPROPERTY(BlueprintReadOnly, Category = "Run") float Style = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "Run") int32 StyleRank = 0;
	/** The dynamic difficulty estimate (starts at 0.5, clamped to the difficulty's DDA range). */
	UPROPERTY(BlueprintReadOnly, Category = "Run") float Skill = 0.5f;
	UPROPERTY(BlueprintReadOnly, Category = "Run") float Time = 0.f;
};

/** Style actions (each kind repeated recently is worth less). */
UENUM(BlueprintType)
enum class EOverdriveStyle : uint8
{
	Slash, Chain, Ricochet, Parry, Perfect, Skill, Reflect, Zandatsu, Graze, Train, BossHit, Weakpoint, Clash, Dodge, Hack
};

namespace OD
{
	/** Plane (px, x across the roof, y down the screen) -> world (cm). Screen "up" is the train's forward (+X). */
	inline FVector ToWorld(const FVector2D& P, const FOverdriveTuning& T, float Height = 0.f)
	{
		const float CX = (T.ArenaLeft + T.ArenaRight) * 0.5f;
		return FVector(-(P.Y - T.ArenaLength * 0.5f) * T.UnitScale, (P.X - CX) * T.UnitScale, T.RoofZ + Height);
	}
	inline FVector2D FromWorld(const FVector& W, const FOverdriveTuning& T)
	{
		const float CX = (T.ArenaLeft + T.ArenaRight) * 0.5f;
		return FVector2D(W.Y / T.UnitScale + CX, -W.X / T.UnitScale + T.ArenaLength * 0.5f);
	}
	/** A plane angle (radians, atan2 of the screen) as a world yaw in degrees. */
	inline float AngleToYaw(float A) { return FMath::RadiansToDegrees(FMath::Atan2(FMath::Cos(A), -FMath::Sin(A))); }
	inline FVector2D Dir(float A) { return FVector2D(FMath::Cos(A), FMath::Sin(A)); }
	inline float AngleOf(const FVector2D& V) { return FMath::Atan2(V.Y, V.X); }
	/** Shortest signed difference between two angles (radians). */
	inline float AngDiff(float A, float B) { return FMath::FindDeltaAngleRadians(B, A); }
}
