// Project Settings > Game > Overdrive: the DataTables, the classes to spawn for each enemy/boss id, and the tuning.
#pragma once

#include "CoreMinimal.h"
#include "Engine/DeveloperSettings.h"
#include "Engine/DataTable.h"
#include "Core/OverdriveTypes.h"
#include "OverdriveSettings.generated.h"

class AOverdriveEnemy;
class AOverdriveBoss;
class UStaticMesh;

UCLASS(Config = Game, DefaultConfig, meta = (DisplayName = "Overdrive"))
class OVERDRIVE_API UOverdriveSettings : public UDeveloperSettings
{
	GENERATED_BODY()

public:
	UOverdriveSettings() { CategoryName = TEXT("Game"); }

	// ---- data (import Data/DataTables/DT_*.csv with the matching row struct, then point these at them) ----
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Weapons;
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Heroes;
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Enemies;
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Bosses;
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Stages;
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Difficulties;
	UPROPERTY(Config, EditAnywhere, Category = "Data") TSoftObjectPtr<UDataTable> Themes;

	// ---- what to spawn ----
	/** Enemy id (DT_Enemies row name) -> the Blueprint to spawn. Ids without an entry use DefaultEnemyClass. */
	UPROPERTY(Config, EditAnywhere, Category = "Classes") TMap<FName, TSoftClassPtr<AOverdriveEnemy>> EnemyClasses;
	UPROPERTY(Config, EditAnywhere, Category = "Classes") TSoftClassPtr<AOverdriveEnemy> DefaultEnemyClass;
	/** Boss id (DT_Bosses row name) -> the Blueprint to spawn. */
	UPROPERTY(Config, EditAnywhere, Category = "Classes") TMap<FName, TSoftClassPtr<AOverdriveBoss>> BossClasses;
	UPROPERTY(Config, EditAnywhere, Category = "Classes") TSoftClassPtr<AOverdriveBoss> DefaultBossClass;
	/** A small sphere for shots (one instanced mesh draws every bullet). */
	UPROPERTY(Config, EditAnywhere, Category = "Classes") TSoftObjectPtr<UStaticMesh> BulletMesh;

	// ---- defaults ----
	UPROPERTY(Config, EditAnywhere, Category = "Defaults") FName DefaultWeapon = TEXT("katana");
	UPROPERTY(Config, EditAnywhere, Category = "Defaults") FName DefaultHero = TEXT("cyan");
	UPROPERTY(Config, EditAnywhere, Category = "Defaults") FName DefaultDifficulty = TEXT("ronin");
	UPROPERTY(Config, EditAnywhere, Category = "Defaults") FName DefaultStage = TEXT("S_1_1");

	UPROPERTY(Config, EditAnywhere, Category = "Tuning") FOverdriveTuning Tuning;

	static const UOverdriveSettings& Get() { return *GetDefault<UOverdriveSettings>(); }
	static const FOverdriveTuning& T() { return Get().Tuning; }
};
