// The heart of the port: one fixed 60 Hz simulation step for the whole roof (player, director, enemies, boss,
// bullets, score), the same order as the web build's sim(). Actors are views: they keep their state in plane
// coordinates (game px) and copy it to their transform after the steps of a frame.
#pragma once

#include "CoreMinimal.h"
#include "Subsystems/WorldSubsystem.h"
#include "Core/OverdriveTypes.h"
#include "Data/OverdriveDataRows.h"
#include "OverdriveSimSubsystem.generated.h"

class ANinjaPawn;
class AOverdriveEnemy;
class AOverdriveBoss;
class AOverdriveBulletView;

DECLARE_DYNAMIC_MULTICAST_DELEGATE(FOverdriveSimEvent);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOverdriveSimIntEvent, int32, Value);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOverdriveBossEvent, AOverdriveBoss*, Boss);

UCLASS()
class OVERDRIVE_API UOverdriveSimSubsystem : public UTickableWorldSubsystem
{
	GENERATED_BODY()

public:
	// ---- running a stage ----
	/** Start a story stage (DT_Stages row name, e.g. S_1_1) on a difficulty (DT_Difficulties row name). */
	UFUNCTION(BlueprintCallable, Category = "Overdrive") void StartStage(FName StageRow, FName DifficultyRow);
	/** The endless Maglev Run: cars of 10 kills, every 3rd car a boss. */
	UFUNCTION(BlueprintCallable, Category = "Overdrive") void StartEndless(FName DifficultyRow);
	UFUNCTION(BlueprintCallable, Category = "Overdrive") void StopRun();
	UFUNCTION(BlueprintPure, Category = "Overdrive") bool IsRunning() const { return bRunning; }

	// ---- spawning ----
	UFUNCTION(BlueprintCallable, Category = "Overdrive") AOverdriveEnemy* SpawnEnemy(FName TypeId, FVector2D Pos, bool bElite, bool bRandomEdge = true);
	UFUNCTION(BlueprintCallable, Category = "Overdrive") AOverdriveBoss* SpawnBoss(FName BossId, int32 Level = 1);
	/** Fire a hostile shot (speed in px/s, scaled by the difficulty's BulletSpeed). */
	UFUNCTION(BlueprintCallable, Category = "Overdrive") void Shoot(FVector2D Pos, float Angle, float Speed, uint8 Kind = 0);

	// ---- feel ----
	UFUNCTION(BlueprintCallable, Category = "Overdrive") void AddHitStop(float Seconds) { HitStop = FMath::Max(HitStop, Seconds); }
	UFUNCTION(BlueprintCallable, Category = "Overdrive") void SlowMotion(float Seconds, float Factor) { SlowTime = Seconds; SlowFactor = Factor; }

	// ---- scoring (called by the player, enemies and bosses) ----
	void AddScore(float BasePoints);
	void AddCombo(int32 N);
	void AddStyle(EOverdriveStyle Kind, float Base);
	void HurtStyle();
	void AddOverdrive(float N);
	void BeginOverdrive(float Duration) { Run.Overdrive = 0.f; Run.OverdriveTime = Duration; }
	void AddSkill(float Delta);
	void OnEnemyKilled(AOverdriveEnemy* Enemy, float Angle, int32 Source);
	void OnBossKilled(AOverdriveBoss* Boss);

	// ---- attack tokens (v123): only a few enemies wind up an attack at once ----
	bool TryTakeAttackToken(AOverdriveEnemy* Enemy);
	void ReleaseAttackToken(AOverdriveEnemy* Enemy);

	// ---- queries ----
	UFUNCTION(BlueprintPure, Category = "Overdrive") ANinjaPawn* GetPlayer() const;
	UFUNCTION(BlueprintPure, Category = "Overdrive") AOverdriveBoss* GetBoss() const;
	UFUNCTION(BlueprintPure, Category = "Overdrive") FOverdriveRunStats GetRun() const { return Run; }
	const FOverdriveRunStats& RunRef() const { return Run; }
	UFUNCTION(BlueprintPure, Category = "Overdrive") bool IsOverdriveActive() const { return Run.OverdriveTime > 0.f; }
	UFUNCTION(BlueprintPure, Category = "Overdrive") float GetObjectiveProgress() const;
	AOverdriveEnemy* NearestEnemy(const FVector2D& From, float MaxDist) const;
	const TArray<TObjectPtr<AOverdriveEnemy>>& GetEnemies() const { return Enemies; }
	TArray<FOverdriveBullet>& GetBullets() { return Bullets; }
	const FOverdriveDifficultyRow& Diff() const { return Difficulty; }
	const FOverdriveTuning& Tuning() const;
	FRandomStream& Rng() { return Random; }
	int32 DifficultyIndex() const { return DiffIndex; }

	UPROPERTY(BlueprintAssignable, Category = "Overdrive") FOverdriveSimEvent OnStageCleared;
	UPROPERTY(BlueprintAssignable, Category = "Overdrive") FOverdriveSimEvent OnStageFailed;
	UPROPERTY(BlueprintAssignable, Category = "Overdrive") FOverdriveSimIntEvent OnStyleRankUp;
	UPROPERTY(BlueprintAssignable, Category = "Overdrive") FOverdriveSimIntEvent OnComboMilestone;
	UPROPERTY(BlueprintAssignable, Category = "Overdrive") FOverdriveBossEvent OnBossSpawned;

	// UTickableWorldSubsystem
	virtual void Tick(float DeltaTime) override;
	virtual TStatId GetStatId() const override { RETURN_QUICK_DECLARE_CYCLE_STAT(UOverdriveSimSubsystem, STATGROUP_Tickables); }

	/** Called by the pawn when it starts or is possessed (a run already going resets it). */
	void SetPlayer(ANinjaPawn* InPlayer);
	void FailRun();

protected:
	virtual bool DoesSupportWorldType(const EWorldType::Type WorldType) const override
	{
		return WorldType == EWorldType::Game || WorldType == EWorldType::PIE;
	}

private:
	void BeginCommon(FName DifficultyRow);
	void SimStep(float Dt);
	void StepDirector(float Dt);
	void StepEnemies(float Dt);
	void StepBullets(float Dt);
	void StepObjective();
	void ClearStage();
	void SyncViews();
	bool ReflectedShotHits(FOverdriveBullet& B);
	FName PickSpawnType();

	UPROPERTY() TWeakObjectPtr<ANinjaPawn> Player;
	UPROPERTY() TWeakObjectPtr<AOverdriveBoss> Boss;
	UPROPERTY() TArray<TObjectPtr<AOverdriveEnemy>> Enemies;
	UPROPERTY() TObjectPtr<AOverdriveBulletView> BulletView;
	TArray<FOverdriveBullet> Bullets;
	/** Shots fired while the bullet list is being stepped wait here (the list must not grow mid-loop). */
	TArray<FOverdriveBullet> PendingBullets;
	bool bSteppingBullets = false;
	TSet<TWeakObjectPtr<AOverdriveEnemy>> TokenHolders;

	FOverdriveRunStats Run;
	FOverdriveDifficultyRow Difficulty;
	FOverdriveStageRow Stage;
	FRandomStream Random;
	int32 DiffIndex = 1;
	bool bRunning = false;
	bool bEndless = false;
	bool bWon = false;

	// director
	TArray<FName> PoolTypes;
	TArray<float> PoolWeights;
	float PoolSum = 0.f;
	float SpawnTimer = 0.8f;
	int32 MaxAlive = 4;
	float SpawnInterval = 1.5f;
	float EliteChance = 0.f;
	FName PendingBoss = NAME_None;
	int32 CarKills = 0;
	int32 Car = 1;

	// time
	float Accumulator = 0.f;
	float HitStop = 0.f;
	float SlowTime = 0.f;
	float SlowFactor = 1.f;

	// style memory (the last 6 actions)
	uint8 StyleRecent[6] = { 255, 255, 255, 255, 255, 255 };
	int32 StyleIndex = 0;
};
