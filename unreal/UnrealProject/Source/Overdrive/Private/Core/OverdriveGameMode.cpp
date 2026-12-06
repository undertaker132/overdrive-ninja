#include "Core/OverdriveGameMode.h"
#include "Core/OverdriveSettings.h"
#include "Core/OverdriveSimSubsystem.h"
#include "Player/NinjaPawn.h"
#include "Bosses/OverdriveBoss.h"
#include "Engine/World.h"
#include "TimerManager.h"

AOverdriveGameMode::AOverdriveGameMode()
{
	DefaultPawnClass = ANinjaPawn::StaticClass();
	HUDClass = AOverdriveDebugHUD::StaticClass();
}

void AOverdriveGameMode::StartPlay()
{
	Super::StartPlay();
	if (UOverdriveSimSubsystem* Sim = GetWorld()->GetSubsystem<UOverdriveSimSubsystem>())
	{
		Sim->OnStageCleared.AddDynamic(this, &AOverdriveGameMode::HandleRunOver);
		Sim->OnStageFailed.AddDynamic(this, &AOverdriveGameMode::HandleRunOver);
	}
	// one frame later, so the player's pawn exists and has registered itself
	GetWorldTimerManager().SetTimerForNextTick(this, &AOverdriveGameMode::StartRun);
}

void AOverdriveGameMode::StartRun()
{
	UOverdriveSimSubsystem* Sim = GetWorld()->GetSubsystem<UOverdriveSimSubsystem>();
	if (!Sim) return;
	const UOverdriveSettings& S = UOverdriveSettings::Get();
	const FName Diff = Difficulty.IsNone() ? S.DefaultDifficulty : Difficulty;
	if (StageToPlay == TEXT("Endless")) Sim->StartEndless(Diff);
	else Sim->StartStage(StageToPlay.IsNone() ? S.DefaultStage : StageToPlay, Diff);
}

void AOverdriveGameMode::HandleRunOver()
{
	if (RestartDelay > 0.f) GetWorldTimerManager().SetTimer(StartTimer, this, &AOverdriveGameMode::StartRun, RestartDelay, false);
}

void AOverdriveDebugHUD::DrawHUD()
{
	Super::DrawHUD();
	const UOverdriveSimSubsystem* Sim = GetWorld()->GetSubsystem<UOverdriveSimSubsystem>();
	if (!Sim) return;
	const FOverdriveRunStats& R = Sim->RunRef();
	static const TCHAR* Ranks[] = { TEXT("D"), TEXT("C"), TEXT("B"), TEXT("A"), TEXT("S"), TEXT("SS"), TEXT("SSS") };
	float Y = 20.f;
	auto Line = [&](const FString& Text, const FLinearColor& Color) { DrawText(Text, Color, 20.f, Y, nullptr, 1.4f); Y += 26.f; };
	Line(FString::Printf(TEXT("SCORE %lld   COMBO x%d   STYLE %s"), R.Score, R.Combo, Ranks[FMath::Clamp(R.StyleRank, 0, 6)]), FLinearColor(0.f, 0.95f, 1.f));
	if (const ANinjaPawn* P = Sim->GetPlayer())
		Line(FString::Printf(TEXT("SHIELDS %d/%d   CHARGES %d/%d   HEAT %.0f%s"), P->Shields, P->MaxShields, P->Charges, P->MaxCharges, P->Heat, P->Lock > 0.f ? TEXT("  OVERHEAT") : TEXT("")), FLinearColor::White);
	Line(Sim->IsOverdriveActive() ? FString::Printf(TEXT("OVERDRIVE %.1f s"), R.OverdriveTime) : FString::Printf(TEXT("OVERDRIVE %.0f%%%s"), R.Overdrive, R.Overdrive >= 100.f ? TEXT("  [SPACE]") : TEXT("")), FLinearColor(1.f, 0.84f, 0.f));
	Line(FString::Printf(TEXT("OBJECTIVE %.0f%%   KILLS %d   CREDITS %d"), FMath::Min(1.f, Sim->GetObjectiveProgress()) * 100.f, R.Kills, R.Credits), FLinearColor(0.5f, 1.f, 0.6f));
	if (const AOverdriveBoss* B = Sim->GetBoss())
		Line(FString::Printf(TEXT("%s  HP %.0f/%.0f  PHASE %d%s"), *B->BossId.ToString().ToUpper(), FMath::Max(0.f, B->HP), B->MaxHP, B->Phase, B->Stagger > 0.f ? TEXT("  STAGGERED: TAP IT") : TEXT("")), FLinearColor(1.f, 0.03f, 0.27f));
	if (!Sim->IsRunning()) Line(TEXT("RUN OVER"), FLinearColor::Yellow);
}
