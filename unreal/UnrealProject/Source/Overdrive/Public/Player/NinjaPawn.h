// The hero: dash-slash, charges, heat, parry window, invulnerability, wall bounces, dodge and Overdrive -
// a line-by-line port of updatePlayer()/slash()/hurt()/calcDmg() of the web build (source/src/41-player.js).
// The pawn keeps its state on the plane (px) and the simulation subsystem steps it at 60 Hz.
// Visuals and sound are Blueprint events (OnSlash, OnBladeHit, OnParry, OnHurt, OnOverdriveStart...).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "Data/OverdriveDataRows.h"
#include "Core/OverdriveTypes.h"
#include "NinjaPawn.generated.h"

class UCapsuleComponent;
class USkeletalMeshComponent;
class UStaticMeshComponent;
class USpringArmComponent;
class UCameraComponent;
class UInputAction;
class UInputMappingContext;
class UOverdriveSimSubsystem;
class AOverdriveEnemy;
struct FInputActionValue;

UCLASS(Blueprintable)
class OVERDRIVE_API ANinjaPawn : public APawn
{
	GENERATED_BODY()

public:
	ANinjaPawn();

	// ---- components ----
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Ninja") TObjectPtr<UCapsuleComponent> Capsule;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Ninja") TObjectPtr<USkeletalMeshComponent> Body;
	/** A cyan sphere shown until Body has a mesh. */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Ninja") TObjectPtr<UStaticMeshComponent> Placeholder;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Ninja") TObjectPtr<USpringArmComponent> CameraArm;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Ninja") TObjectPtr<UCameraComponent> Camera;

	// ---- input (left empty, working defaults are created at runtime: LMB/touch drag or tap = dash, RMB = dodge, Space = Overdrive; gamepad: stick + A, B, RB) ----
	UPROPERTY(EditAnywhere, Category = "Input") TObjectPtr<UInputMappingContext> InputContext;
	UPROPERTY(EditAnywhere, Category = "Input") TObjectPtr<UInputAction> SlashAction;
	UPROPERTY(EditAnywhere, Category = "Input") TObjectPtr<UInputAction> AimAction;
	UPROPERTY(EditAnywhere, Category = "Input") TObjectPtr<UInputAction> DodgeAction;
	UPROPERTY(EditAnywhere, Category = "Input") TObjectPtr<UInputAction> OverdriveAction;

	// ---- loadout ----
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Ninja") FName WeaponId = TEXT("katana");
	UPROPERTY(BlueprintReadOnly, Category = "Ninja") FOverdriveWeaponRow Weapon;
	/** Upgrade levels (shop): damage, cooldown, parry, heat, shield. */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Ninja") int32 UpgDamage = 0;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Ninja") int32 UpgCool = 0;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Ninja") int32 UpgParry = 0;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Ninja") int32 UpgHeat = 0;
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Ninja") int32 UpgShield = 0;

	// ---- live state (read these in the Animation Blueprint and the HUD) ----
	UPROPERTY(BlueprintReadOnly, Category = "State") FVector2D SimPos = FVector2D(210.f, 560.f);
	UPROPERTY(BlueprintReadOnly, Category = "State") FVector2D SimVel = FVector2D::ZeroVector;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Angle = -UE_HALF_PI;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Facing = -UE_HALF_PI;
	UPROPERTY(BlueprintReadOnly, Category = "State") float DashTime = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float ParryTime = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float IFrames = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Heat = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Lock = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 Charges = 2;
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 MaxCharges = 2;
	UPROPERTY(BlueprintReadOnly, Category = "State") float RechargeTimer = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 Shields = 3;
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 MaxShields = 3;
	UPROPERTY(BlueprintReadOnly, Category = "State") bool bBounced = false;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Speed = 0.f;
	/** Increases with every dash; an enemy is hit once per dash. */
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 DashSeq = 0;

	UFUNCTION(BlueprintPure, Category = "Ninja") bool IsDashing() const { return DashTime > 0.f; }
	UFUNCTION(BlueprintPure, Category = "Ninja") bool IsHot() const;
	UFUNCTION(BlueprintPure, Category = "Ninja") float HitRadius() const;

	// ---- commands (queued, applied at the next simulation step) ----
	UFUNCTION(BlueprintCallable, Category = "Ninja") void RequestSlash(float PlaneAngle) { PendingSlash = PlaneAngle; bHasPendingSlash = true; }
	UFUNCTION(BlueprintCallable, Category = "Ninja") void RequestDodge(float PlaneAngle) { PendingDodge = PlaneAngle; bHasPendingDodge = true; }
	UFUNCTION(BlueprintCallable, Category = "Ninja") void RequestOverdrive() { bPendingOverdrive = true; }

	// ---- called by the simulation ----
	void ResetForRun(UOverdriveSimSubsystem& Sim);
	void SimStep(float Dt, UOverdriveSimSubsystem& Sim);
	void HitEnemy(AOverdriveEnemy* Enemy, UOverdriveSimSubsystem& Sim);
	void ParryBullet(FOverdriveBullet& B, UOverdriveSimSubsystem& Sim);
	void Graze(FOverdriveBullet& B, UOverdriveSimSubsystem& Sim);
	/** Returns false when the hit was ignored (invulnerable, start of a dash, Overdrive). */
	bool Hurt(UOverdriveSimSubsystem& Sim);
	float CalcDamage(UOverdriveSimSubsystem& Sim, bool& bOutCrit);
	/** A blade hit landed on anything (enemy, part, boss): refund a charge, stretch the dash, hit-stop. */
	void OnBladeHit(UOverdriveSimSubsystem& Sim, bool bCrit);
	void SyncTransform(const FOverdriveTuning& T);

	// ---- events for Blueprint (VFX, sound, camera) ----
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnSlash(float PlaneAngle, bool bOverdrive);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnBladeHitFX(FVector WorldPos, bool bCrit, bool bKilled);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnParry(FVector WorldPos, bool bPerfect);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnGraze(FVector WorldPos);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnWallBounce(FVector WorldPos);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnHurt(int32 ShieldsLeft);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnOverheat();
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnBlocked(FVector WorldPos);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnDodge(float PlaneAngle);
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnOverdriveStart();
	UFUNCTION(BlueprintImplementableEvent, Category = "Ninja") void OnDeath();

protected:
	virtual void BeginPlay() override;
	virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
	virtual void NotifyControllerChanged() override;

private:
	void EnsureInput();
	void Slash(float A, UOverdriveSimSubsystem& Sim);
	void Dodge(float A, UOverdriveSimSubsystem& Sim);
	void StartOverdrive(UOverdriveSimSubsystem& Sim);
	void LoadWeapon();

	void OnSlashPressed(const FInputActionValue& Value);
	void OnSlashReleased(const FInputActionValue& Value);
	void OnAim(const FInputActionValue& Value);
	void OnDodgeInput(const FInputActionValue& Value);
	void OnOverdriveInput(const FInputActionValue& Value);
	bool PointerOnRoof(FVector2D& OutPlane) const;

	float RechargeTime = 0.66f;
	float ParryWindowMax = 0.15f;
	float HeatCool = 12.f;
	float DamageMul = 1.f;
	float DodgeCooldown = 0.f;
	float WallRunTime = 0.f;

	bool bHasPendingSlash = false, bHasPendingDodge = false, bPendingOverdrive = false;
	float PendingSlash = 0.f, PendingDodge = 0.f;
	FVector2D StickAim = FVector2D::ZeroVector;
	FVector2D PressPlane = FVector2D::ZeroVector;
	bool bPressOnRoof = false;
};
