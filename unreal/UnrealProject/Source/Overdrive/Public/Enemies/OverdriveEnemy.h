// An enemy: its numbers come from DT_Enemies, its behavior from a switch on the type id (a port of updateEnemy()
// in source/src/42-enemies.js). Make one Blueprint child per type for the look (mesh, AnimBP, Niagara), and map it
// in Project Settings > Overdrive > Enemy Classes. The behavior stays in C++ so every type plays like the web build.
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Pawn.h"
#include "Data/OverdriveDataRows.h"
#include "Core/OverdriveTypes.h"
#include "OverdriveEnemy.generated.h"

class USceneComponent;
class USkeletalMeshComponent;
class UStaticMeshComponent;
class UOverdriveSimSubsystem;

UCLASS(Blueprintable)
class OVERDRIVE_API AOverdriveEnemy : public APawn
{
	GENERATED_BODY()

public:
	AOverdriveEnemy();

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Enemy") TObjectPtr<USceneComponent> Root;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Enemy") TObjectPtr<USkeletalMeshComponent> Body;
	/** A red (gold if elite) sphere shown until Body has a mesh. */
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Enemy") TObjectPtr<UStaticMeshComponent> Placeholder;
	/** Height of the body above the roof, in cm (drones hover). */
	UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Enemy") float HoverHeight = 0.f;

	// ---- data ----
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") FName TypeId;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") float HP = 1.f;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") float MaxHP = 1.f;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") float Radius = 15.f;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") float Speed = 100.f;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") int32 ScoreValue = 100;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") int32 Coins = 2;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") bool bElite = false;
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") bool bMiniBoss = false;
	/** 1 swift, 2 storm, 3 split, 4 regen, 5 thorns (elites only). */
	UPROPERTY(BlueprintReadOnly, Category = "Enemy") int32 Affix = 0;

	// ---- live state ----
	UPROPERTY(BlueprintReadOnly, Category = "State") bool bAlive = true;
	UPROPERTY(BlueprintReadOnly, Category = "State") FVector2D SimPos = FVector2D::ZeroVector;
	UPROPERTY(BlueprintReadOnly, Category = "State") FVector2D SimVel = FVector2D::ZeroVector;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Facing = 0.f;
	/** A front shield (brute, enforcer): a plain dash from the front bounces off. */
	UPROPERTY(BlueprintReadOnly, Category = "State") bool bFrontShield = false;
	/** A bubble (elites, warden links, medic heals): absorbs one hit of any kind. */
	UPROPERTY(BlueprintReadOnly, Category = "State") bool bBubble = false;
	UPROPERTY(BlueprintReadOnly, Category = "State") float SpawnTimer = 0.45f;
	/** 0..1 how visible it is (phantoms fade). Hidden enemies cannot be hit. */
	UPROPERTY(BlueprintReadOnly, Category = "State") float Visibility = 1.f;
	/** Hit flash 1 -> 0. */
	UPROPERTY(BlueprintReadOnly, Category = "State") float Flash = 0.f;
	/** Behavior state and its timer (0 = moving; >0 = a wind-up or an attack, per type). */
	UPROPERTY(BlueprintReadOnly, Category = "State") int32 State = 0;
	UPROPERTY(BlueprintReadOnly, Category = "State") float StateTimer = 0.f;
	UPROPERTY(BlueprintReadOnly, Category = "State") float Cooldown = 1.f;
	/** The player's dash number that last hit it (one hit per dash). */
	int32 LastHitSeq = -1;
	float Age = 0.f;
	float LockedAngle = 0.f;
	int32 SeenDashSeq = -1;
	int32 Uid = 0;

	// ---- simulation ----
	virtual void InitEnemy(FName InType, const FOverdriveEnemyRow& Row, bool bInElite, UOverdriveSimSubsystem& Sim);
	virtual void SimStep(float Dt, UOverdriveSimSubsystem& Sim);
	/** Returns true when this hit killed it. Source: 0 blade, 1 overdrive, 2 blast, 3 skill, 4 reflected shot. */
	bool ApplyDamage(float Damage, float Angle, bool bCrit, int32 Source, UOverdriveSimSubsystem& Sim);
	bool IsFacing(const FVector2D& From) const;
	bool CanBeHit() const { return bAlive && SpawnTimer <= 0.f && Visibility > 0.3f; }
	void Explode(UOverdriveSimSubsystem& Sim);
	void SyncTransform(const FOverdriveTuning& T);

	// ---- events for Blueprint ----
	UFUNCTION(BlueprintImplementableEvent, Category = "Enemy") void OnSpawned();
	/** An attack is winding up (show the telegraph: aim line, glow, sound). */
	UFUNCTION(BlueprintImplementableEvent, Category = "Enemy") void OnTelegraph(float Seconds);
	UFUNCTION(BlueprintImplementableEvent, Category = "Enemy") void OnAttack();
	UFUNCTION(BlueprintImplementableEvent, Category = "Enemy") void OnHitReact(float PlaneAngle, bool bCrit);
	UFUNCTION(BlueprintImplementableEvent, Category = "Enemy") void OnShieldPop();
	UFUNCTION(BlueprintImplementableEvent, Category = "Enemy") void OnDeath(float PlaneAngle, bool bExecution);

protected:
	void Chase(float Dt, float Sp, const FVector2D& To, float Weave);
	void KeepRange(float Dt, float Sp, const FVector2D& To, float Near, float Far, float Strafe);
	bool WindUp(UOverdriveSimSubsystem& Sim, float Seconds);
};
