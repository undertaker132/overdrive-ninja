// Draws every shot with one instanced mesh (hostile shots and reflected shots in two colors).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Core/OverdriveTypes.h"
#include "OverdriveBulletView.generated.h"

class UInstancedStaticMeshComponent;

UCLASS()
class OVERDRIVE_API AOverdriveBulletView : public AActor
{
	GENERATED_BODY()

public:
	AOverdriveBulletView();

	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Bullets") TObjectPtr<UInstancedStaticMeshComponent> Hostile;
	UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Bullets") TObjectPtr<UInstancedStaticMeshComponent> Reflected;
	/** Height of the shots above the roof (cm). */
	UPROPERTY(EditAnywhere, Category = "Bullets") float Height = 70.f;

	void Sync(const TArray<FOverdriveBullet>& Bullets, const FOverdriveTuning& T);
};
