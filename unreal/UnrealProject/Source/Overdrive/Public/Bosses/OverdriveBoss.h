// The boss framework of the web build (source/src/43-boss-core.js): breakable parts that armor the body,
// a rotating gold weakpoint (x3 damage + 2 s stagger), ZANDATSU taps while staggered, phases by HP, a kill-cam.
// Each boss's attacks go in TickAttacks: override it in C++ or in a Blueprint child (see Docs/GDD.md section 7
// for what each of the 17 bosses does). The default TickAttacks is a generic three-phase pattern to test with.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "Data/OverdriveDataRows.h"
#include "Core/OverdriveTypes.h"
#include "OverdriveBoss.generated.h"

class USceneComponent;
class USkeletalMeshComponent;
class UStaticMeshComponent;
class UOverdriveSimSubsystem;

USTRUCT(BlueprintType)
struct OVERDRIVE_API FOverdriveBossPart
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Part") FName Name;
	/** Offset from the body on the plane (px). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Part") FVector2D Offset = FVector2D::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Part") float Radius = 20.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Part") float HP = 16.f;
	UPROPERTY(BlueprintReadOnly, Category = "Part") float MaxHP = 16.f;
	UPROPERTY(BlueprintReadOnly, Category = "Part") bool bAlive = true;
	UPROPERTY(BlueprintReadOnly, Category = "Part") FVector2D Pos = FVector2D::ZeroVector;
	int32 LastHitSeq = -1;
	float HitCooldown = 0.f;
};

UCLASS(Blueprintable)
class OVERDRIVE_API AOverdriveBoss : public APawn
{
	GENERATED_BODY()

public:
	AOverdriveBoss();

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Boss") TObjectPtr<USceneComponent> Root;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Boss") TObjectPtr<USkeletalMeshComponent> Body;
	/** A magenta sphere shown until Body has a mesh. */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Boss") TObjectPtr<UStaticMeshComponent> Placeholder;

	UPROPERTY(BlueprintReadOnly, Category = "Boss") FName BossId;
	UPROPERTY(BlueprintReadOnly, Category = "Boss") int32 Level = 1;
	UPROPERTY(BlueprintReadOnly, Category = "Boss") float HP = 100.f;
	UPROPERTY(BlueprintReadOnly, Category = "Boss") float MaxHP = 100.f;
	UPROPERTY(BlueprintReadOnly, Category = "Boss") float Radius = 44.f;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss") TArray<FOverdriveBossPart> Parts;
	/** Damage multiplier on the body while any part lives (0.3-0.45 in the web build). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss") float ArmoredBodyMul = 0.4f;
	/** Fully shielded (e.g. HYDRA until its heads are gone, BENKEI until the bells ring in order). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss") bool bShield = false;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss") bool bWeakpointOn = true;
	/** Where the boss rests, on the plane (fraction of the roof length from the front). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Boss") float HomeY = 0.22f;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Boss") float HoverHeight = 120.f;

	// ---- live state ----
	UPROPERTY(BlueprintReadOnly, Category = "State") FVector2D SimPos = FVector2D(210.f, -120.f);
	UPROPERTY(BlueprintReadOnly, Category = "State") FVector2D Home = FVector2D(210.f, 200.f);
	UPROPERTY(BlueprintReadOnly, Category = "State") float Facing = UE_HALF_PI;
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 Phase = 1;
	/** The gold weakpoint's angle around the body (radians). */
	UPROPERTY(BlueprintReadOnly, Category = "State") float Weakpoint = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Stagger = 0.f;
	/** 0 -> 1 while it flies in. */
	UPROPERTY(BlueprintReadOnly, Category = "State") float Enter = 0.f;
	/** > 0 during the kill-cam. */
	UPROPERTY(BlueprintReadOnly, Category = "State") float Dying = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Age = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Flash = 0.f;

	float Phase2At = 0.65f, Phase3At = 0.33f;
	float WeakpointCooldown = 0.f;
	float AttackTimer = 1.5f, RingTimer = 4.f;
	int32 ZanTaps = 0;
	float ZanCooldown = 0.f;
	int32 LastHitSeq = -1;
	float HitCooldown = 0.f;

	// ---- simulation ----
	virtual void InitBoss(FName InId, const FOverdriveBossRow& Row, int32 InLevel, UOverdriveSimSubsystem& Sim);
	virtual void SimStep(float Dt, UOverdriveSimSubsystem& Sim);
	/** A dash (bMelee) or a shot from From hits the body. */
	void HitBody(float Damage, const FVector2D& From, bool bMelee, UOverdriveSimSubsystem& Sim);
	void HitPart(int32 Index, float Damage, UOverdriveSimSubsystem& Sim);
	/** While staggered: a tap near the boss lands a quick cut (up to 8). Returns true if it was used. */
	UFUNCTION(BlueprintCallable, Category = "Boss") bool ZandatsuTap(FVector2D PlanePos);
	void Collide(UOverdriveSimSubsystem& Sim);
	UFUNCTION(BlueprintPure, Category = "Boss") int32 PartsAlive() const;
	bool IsFighting() const { return Dying <= 0.f && Enter >= 1.f; }
	void SyncTransform(const FOverdriveTuning& T);

	/** The boss's own attacks, one fixed step at a time. Override per boss (C++ or Blueprint). */
	UFUNCTION(BlueprintNativeEvent, Category = "Boss") void TickAttacks(float Dt);
	virtual void TickAttacks_Implementation(float Dt);

	// ---- events for Blueprint ----
	UFUNCTION(BlueprintImplementableEvent, Category = "Boss") void OnPhaseChanged(int32 NewPhase);
	UFUNCTION(BlueprintImplementableEvent, Category = "Boss") void OnPartBroken(FName PartName);
	UFUNCTION(BlueprintImplementableEvent, Category = "Boss") void OnStaggered();
	UFUNCTION(BlueprintImplementableEvent, Category = "Boss") void OnBossHit(FVector WorldPos, bool bWeakpoint);
	UFUNCTION(BlueprintImplementableEvent, Category = "Boss") void OnTelegraph(FVector2D Target, float Seconds);
	UFUNCTION(BlueprintImplementableEvent, Category = "Boss") void OnBossDeath();

protected:
	UPROPERTY() TObjectPtr<UOverdriveSimSubsystem> SimRef;
	void Kill(UOverdriveSimSubsystem& Sim);
};
