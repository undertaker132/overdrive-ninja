using UnrealBuildTool;
using System.Collections.Generic;

public class OverdriveEditorTarget : TargetRules
{
	public OverdriveEditorTarget(TargetInfo Target) : base(Target)
	{
		Type = TargetType.Editor;
		DefaultBuildSettings = BuildSettingsVersion.Latest;
		IncludeOrderVersion = EngineIncludeOrderVersion.Latest;
		ExtraModuleNames.Add("Overdrive");
	}
}
