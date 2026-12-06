// Spawns the ninja and starts a stage when the level begins (the stage and difficulty come from Project Settings).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "GameFramework/HUD.h"
#include "OverdriveGameMode.generated.h"

UCLASS()
class OVERDRIVE_API AOverdriveGameMode : public AGameModeBase
{
	GENERATED_BODY()

public:
	AOverdriveGameMode();
	/** None = the default stage from Project Settings. "Endless" = the Maglev Run. */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Overdrive") FName StageToPlay;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Overdrive") FName Difficulty;
	/** Start again this many seconds after a clear or a fail (0 = never). */
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Overdrive") float RestartDelay = 3.f;

	UFUNCTION(BlueprintCallable, Category = "Overdrive") void StartRun();

protected:
	virtual void StartPlay() override;

private:
	UFUNCTION() void HandleRunOver();
	FTimerHandle StartTimer;
};

/** A plain debug HUD: score, combo, style, shields, charges, heat, Overdrive, objective. Replace it with UMG. */
UCLASS()
class OVERDRIVE_API AOverdriveDebugHUD : public AHUD
{
	GENERATED_BODY()

public:
	virtual void DrawHUD() override;
};
