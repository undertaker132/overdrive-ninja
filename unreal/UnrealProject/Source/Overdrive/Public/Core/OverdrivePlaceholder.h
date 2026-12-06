// A plain colored sphere that stands in for the hero, an enemy or a boss until its Body gets a real mesh,
// so a fresh project shows the whole game loop before any art is imported (milestone M0).
// It hides itself as soon as Body has a skeletal mesh (set one in a Blueprint child).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "Components/StaticMeshComponent.h"
#include "Components/SkeletalMeshComponent.h"
#include "Engine/StaticMesh.h"
#include "Materials/MaterialInstanceDynamic.h"
#include "UObject/ConstructorHelpers.h"

namespace OD
{
	/** Call from the actor's constructor. */
	inline UStaticMeshComponent* MakePlaceholder(AActor* Owner, USceneComponent* Parent)
	{
		UStaticMeshComponent* C = Owner->CreateDefaultSubobject<UStaticMeshComponent>(TEXT("Placeholder"));
		C->SetupAttachment(Parent);
		C->SetCollisionProfileName(TEXT("NoCollision"));
		static ConstructorHelpers::FObjectFinder<UStaticMesh> Sphere(TEXT("/Engine/BasicShapes/Sphere.Sphere"));
		if (Sphere.Succeeded()) C->SetStaticMesh(Sphere.Object);
		return C;
	}

	/** Size (sim radius in cm), lift (center height above the actor's origin, cm) and tint the placeholder - or hide it when Body has a mesh. */
	inline void SetupPlaceholder(UStaticMeshComponent* C, const USkeletalMeshComponent* Body, float RadiusCm, float CenterZ, const FLinearColor& Color)
	{
		if (!C) return;
		const bool bHasBody = Body && Body->GetSkeletalMeshAsset() != nullptr;
		C->SetVisibility(!bHasBody);
		if (bHasBody) return;
		C->SetRelativeScale3D(FVector(RadiusCm / 50.f)); // the engine sphere is 100 cm across
		C->SetRelativeLocation(FVector(0.f, 0.f, CenterZ));
		if (UMaterialInstanceDynamic* M = C->CreateDynamicMaterialInstance(0)) M->SetVectorParameterValue(TEXT("Color"), Color); // BasicShapeMaterial's color parameter
	}
}
