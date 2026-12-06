#include "Core/OverdriveBulletView.h"
#include "Core/OverdriveSettings.h"
#include "Components/InstancedStaticMeshComponent.h"
#include "Engine/StaticMesh.h"

AOverdriveBulletView::AOverdriveBulletView()
{
	PrimaryActorTick.bCanEverTick = false;
	Hostile = CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("Hostile"));
	RootComponent = Hostile;
	Reflected = CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("Reflected"));
	Reflected->SetupAttachment(Hostile);
	for (UInstancedStaticMeshComponent* C : { Hostile.Get(), Reflected.Get() })
	{
		C->SetCollisionEnabled(ECollisionEnabled::NoCollision);
		C->SetCastShadow(false);
		C->SetUsingAbsoluteLocation(true);
	}
}

void AOverdriveBulletView::Sync(const TArray<FOverdriveBullet>& Bullets, const FOverdriveTuning& T)
{
	if (!Hostile->GetStaticMesh())
	{
		if (UStaticMesh* M = UOverdriveSettings::Get().BulletMesh.LoadSynchronous()) { Hostile->SetStaticMesh(M); Reflected->SetStaticMesh(M); }
		else return;
	}
	Hostile->ClearInstances();
	Reflected->ClearInstances();
	// the engine sphere is 100 cm wide: scale it to the shot's radius
	for (const FOverdriveBullet& B : Bullets)
	{
		if (!B.bAlive) continue;
		const float S = B.Radius * 2.f * T.UnitScale / 100.f;
		const FTransform X(FRotator::ZeroRotator, OD::ToWorld(B.Pos, T, Height), FVector(S));
		(B.bReflected ? Reflected : Hostile)->AddInstance(X, true);
	}
}
