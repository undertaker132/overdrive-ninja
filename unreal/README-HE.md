# Overdrive: Cyber Slash — ערכת מעבר ל-Unreal Engine 5

הערכה הזו מכילה כל מה שאפשר להוציא מגרסת הווב (v130) בשביל לבנות את המשחק מחדש ב-Unreal Engine 5.5:
- כל הנתונים והחוקים
- כל המודלים, הסאונד, המוזיקה, האיורים והפונטים
- כל הטקסטים בארבע שפות
- פרויקט C++ התחלתי שכבר מריץ את לולאת המשחק

> **חשוב להבין:** אין כלי שממיר משחק JavaScript ל-Unreal. זה כתיבה מחדש. הערכה חוסכת את הניחושים: כל מספר, כל שלב, כל בוס וכל טקסט כבר מוכנים לייבוא. בנוסף יש שלד קוד שעובד לפי אותם חוקים בדיוק. שאר העבודה היא פיתוח אמיתי (ראו `Docs/PORTING_PLAN.md`).

## מה יש בערכה

| תיקייה | מה בפנים |
|---|---|
| `UnrealProject/` | פרויקט UE 5.5 ב-C++: סימולציה קבועה של 60 צעדים בשנייה, הגיבור (דאש-סלאש, טעינות, חום, פארי, דודג', אוברדרייב), 21 סוגי אויבים (12 עם התנהגות מלאה), מערכת הבוסים (חלקים, נקודת תורפה, זנדטסו, שלבים), כדורים, ניקוד, קומבו, סטייל, במאי, HUD לבדיקה. |
| `Data/DataTables/` | 19 טבלאות CSV: גיבורים, נשקים, אויבים, בוסים, פרקים, שלבים, ערכות נושא, רמות קושי, שדרוגים, סינרגיות, שרידים, חיות מחמד, הישגים, מסלולים, חנות, נדירויות, ארגזים, כישרונות, מאסטרי. |
| `Data/Story/` | הסיפור: 20 דמויות, 357 שורות דיאלוג (פרולוג ולפני ואחרי כל שלב), 91 פאנלים של קומיקס. |
| `Data/Localization/` | טבלאות מחרוזות (`ST_Game` כ-4,664 מחרוזות, `ST_Story` 533 מחרוזות) וקובצי PO לעברית, ערבית ורוסית. `strings_all.csv` הוא גיליון אחד עם כל השפות זו לצד זו. |
| `Assets/GameModels/` | 148 מודלי GLB מתוך המשחק: 30 בוסים וחלקי בוסים, 21 אויבים, 41 גיבורים, 19 חיות מחמד, 37 נשקים. |
| `Assets/Models/` | 8 מודלים עם שלד ואנימציות: רובוט, שועל, X Bot, Soldier, אנימציות חרב, אורק, שדים. |
| `Assets/Art/` | 98 איורי גיבורים מלאים, 98 פורטרטים, אייקונים של האפליקציה. |
| `Assets/Audio/` | 48 אפקטים (WAV), 24 דגימות (WAV), 60 שירים של 30 שניות בלופ (OGG). |
| `Assets/Fonts/` | Chakra Petch, Rajdhani, Share Tech Mono, Rubik (עברית), Cairo (ערבית). כולם ברישיון חופשי (OFL). |
| `Docs/GDD.md` | מסמך עיצוב מלא עם המספרים המדויקים של המשחק. |
| `Docs/PORTING_PLAN.md` | תוכנית העבודה: אבני דרך M0–M8, מיפוי של כל קובץ ווב למחלקה ב-Unreal, צינור הנכסים. |
| `Docs/LICENSES.md` | רישיונות וקרדיטים לכל נכס. |
| `Docs/Screenshots/` | צילומי ייחוס של גרסת הווב (טלפון ו-PC): תפריטים, משחק בתלת-ממד, בוסים. |
| `Tools/` | הסקריפטים שיצרו את כל זה מגרסת הווב. מריצים אותם שוב כשהמשחק משתנה. |

## שלב 1: התקנה (פעם אחת)

1. **מחשב:** Windows 10 או 11, כרטיס מסך עם DirectX 12, לפחות 16 GB זיכרון (מומלץ 32), ולפחות 150 GB פנויים ב-SSD.
2. **Epic Games Launcher:** מתקינים מ-https://www.unrealengine.com ונכנסים עם חשבון Epic. בלשונית Unreal Engine › Library מתקינים את **Unreal Engine 5.5**.
3. **Visual Studio 2022** (גרסת Community החינמית). בהתקנה מסמנים:
   - Game development with C++, כולל הרכיב Unreal Engine installer
   - Desktop development with C++
   - .NET desktop development
   - את ה-Windows 10/11 SDK העדכני
4. מעתיקים את התיקייה `UnrealProject` לנתיב קצר בלי עברית ובלי רווחים, למשל `C:\Dev\Overdrive`. ל-Unreal יש בעיה עם נתיבים ארוכים.

## שלב 2: בנייה ופתיחה

1. לוחצים קליק ימני על `Overdrive.uproject` › **Generate Visual Studio project files**.
   אם האפשרות לא מופיעה: קליק ימני › Open with › Unreal Engine Version Selector.
2. פותחים את `Overdrive.sln`, בוחרים **Development Editor** ו-**Win64**, ולוחצים Build.
3. אם יש שגיאות קומפילציה, זה צפוי בבנייה הראשונה. הקוד נבדק תחבירית מול חיקוי של ה-API של Unreal, אבל לא מול המנוע האמיתי.
   מעתיקים את השגיאות ל-Claude. אפשר גם להריץ Claude Code על המחשב בתוך תיקיית הפרויקט, והוא יתקן אותן.
4. פותחים את `Overdrive.uproject`. העורך עולה.

## שלב 3: שלב הגג והפעלה ראשונה (אבן דרך M0)

1. ב-Content Browser יוצרים תיקייה `Maps`. אז File › New Level › **Basic**, ושומרים בשם `Roof` (הנתיב `/Game/Maps/Roof`).
2. מוסיפים Plane גדול כגג הרכבת: מרכז ב-0,0,0, Scale X=22.5 ו-Y=8.5. זה 900×340 פיקסלים של המשחק, ביחס של פיקסל = 2.5 ס"מ.
3. לוחצים **Play**. כבר עכשיו אמורים לראות:
   - כדור ציאן: הגיבור
   - כדורים אדומים: אויבים (זהב לעילית)
   - כדור מג'נטה: בוס, כשהוא מגיע (בריצה האינסופית: בכל קרון שלישי)
   - כדורי אש
   - טקסט דיבאג עם ניקוד, קומבו, חום וטעינות

   שליטה:
   - עכבר: לוחצים וגוררים ומשחררים לדאש, או לוחצים קליק כדי לזנק לנקודה
   - קליק ימני: דודג'
   - רווח: אוברדרייב
   - בקר: סטיק ו-A לדאש, B לדודג', RB לאוברדרייב

   הכדורים הם ממלאי מקום. הם נעלמים מעצמם ברגע ששמים מודל אמיתי ב-`Body`.

## שלב 4: ייבוא הנתונים

יוצרים תיקייה `Content/Overdrive/Data`. השמות והנתיבים חייבים להיות בדיוק כאלה, כי ההגדרות ב-`Config/DefaultGame.ini` מצביעות עליהם.

**א. טבלאות המחרוזות קודם** (כי כל הטבלאות מפנות אליהן):
1. Add › Miscellaneous › **String Table**, בשם `ST_Game`.
2. פותחים אותה ורושמים בשדה **Namespace** את `ST_Game`. זה מה שמאפשר לקובצי התרגום להתחבר אחר כך.
3. לוחצים **Import from CSV** ובוחרים `Data/Localization/ST_Game.csv`.
4. חוזרים על אותם צעדים עם `ST_Story` והקובץ `Data/Story/ST_Story.csv`.

**ב. טבלאות הנתונים:** גוררים כל קובץ `DT_*.csv` לתיקייה, בוחרים **DataTable**, ובוחרים את סוג השורה (Row Type) המתאים:

| קובץ | Row Type |
|---|---|
| DT_Heroes | OverdriveHeroRow |
| DT_Weapons | OverdriveWeaponRow |
| DT_Enemies | OverdriveEnemyRow |
| DT_Bosses | OverdriveBossRow |
| DT_Chapters | OverdriveChapterRow |
| DT_Stages | OverdriveStageRow |
| DT_Themes | OverdriveThemeRow |
| DT_Difficulties | OverdriveDifficultyRow |
| DT_Upgrades | OverdriveUpgradeRow |
| DT_Synergies | OverdriveSynergyRow |
| DT_Relics | OverdriveRelicRow |
| DT_Pets | OverdrivePetRow |
| DT_Achievements | OverdriveAchievementRow |
| DT_Routes | OverdriveRouteRow |
| DT_RouteShop | OverdriveShopItemRow |
| DT_Rarities | OverdriveRarityRow |
| DT_Crates | OverdriveCrateRow |
| DT_Talents | OverdriveTalentRow |
| DT_MasteryLevels | OverdriveMasteryRow |
| DT_Characters (Story) | OverdriveCharacterRow |
| DT_Dialogue (Story) | OverdriveDialogueRow |
| DT_ComicPanels (Story) | OverdriveComicPanelRow |

אחרי הייבוא לוחצים Play שוב. עכשיו הנשק, האויבים, הבוסים ורמות הקושי מגיעים מהטבלאות. אפשר לבדוק את זה ב-Project Settings › Game › **Overdrive**.

**ג. תרגומים:**
1. Tools › **Localization Dashboard**. בוחרים את היעד Game.
2. מסמנים Gather from Packages ומוסיפים את הנתיב `Content/Overdrive/Data/*`.
3. מוסיפים את התרבויות `he`, `ar`, `ru`.
4. לוחצים **Gather Text**.
5. לכל שפה: **Import Text from PO** ובוחרים `Data/Localization/<שפה>/Game.po`. הקובץ כולל גם את הסיפור.
6. לוחצים **Compile Text**.
7. בודקים: Editor Preferences › Region & Language › Preview Game Language.

אם ייבוא ה-PO לא מתאים את המחרוזות, כנראה ש-Namespace בטבלת המחרוזות שונה. במקרה כזה מייצאים PO מה-Dashboard ומשווים את השורה `msgctxt`.

## שלב 5: ייבוא נכסים

- **מודלים:** גוררים קובצי `.glb` לעורך. ב-UE 5.5 הייבוא עובר דרך Interchange.
  - המודלים ב-`GameModels` הם חלקים קשיחים, בלי שלד.
  - המודלים ב-`Models` כוללים שלד ואנימציות.
  - לגיבור כדאי להשתמש ב-Manny של Unreal או בדמות מ-Mixamo, עם IK Retargeter לאנימציות (פירוט ב-PORTING_PLAN).
- **לחבר מודל לדמות:** יוצרים Blueprint ילד, למשל `BP_Enemy_Drone` מ-`OverdriveEnemy`, ושמים בו את המודל.
  - ב-Project Settings › Overdrive ממלאים את `EnemyClasses` (מזהה אויב → Blueprint) ואת `BossClasses`.
  - בשביל הגיבור יוצרים `BP_Ninja` מ-`NinjaPawn`, ו-GameMode ילד שמגדיר אותו כ-Default Pawn.
- **סאונד:** גוררים קובצי WAV ו-OGG. אם קובץ OGG לא נטען: `ffmpeg -i in.ogg out.wav`.
- **פונטים:** גוררים קובצי TTF ויוצרים Composite Font:
  - ברירת מחדל: Chakra Petch או Rajdhani
  - טווחים: Hebrew → Rubik, Arabic → Cairo, Cyrillic → Rubik
  - בווידג'טים: Text Flow Direction = Auto, כדי שעברית וערבית יוצגו מימין לשמאל.

## מה הלאה

עובדים לפי אבני הדרך ב-`Docs/PORTING_PLAN.md`:
1. קודם התחושה של הגיבור (M1)
2. אחר כך האויבים והבמאי (M2–M3)
3. הבוסים (M4)
4. ממשק וסיפור (M6)
5. שמירה וכלכלה (M5)
6. מראה (M7)
7. פלטפורמות (M8)

כל חוק ומספר נמצאים ב-`Docs/GDD.md`. כל תוכן נמצא בטבלאות.

## מגבלות (בכנות)

- הקוד לא קומפל מול Unreal אמיתי, כי אין מנוע בסביבה שבה הוא נכתב. הוא עבר בדיקת תחביר מול חיקוי של ה-API (`Tools/uemock/check.sh`). צפו לסבב תיקונים קצר בבנייה הראשונה.
- 9 התנהגויות אויבים עוד לא הועברו: warden, medic, miner, mirror, courier, treasure, spider, wraith, diver. כרגע הם רק רודפים אחרי הגיבור.
- ההתקפות הייחודיות של 17 הבוסים לא הועברו. יש להם תבנית כללית, והתיאור של כל אחד נמצא ב-GDD סעיף 7.
- המודלים הם הסגנון הפשוט של גרסת הווב. למראה ברמת קונסולה צריך ארט חדש. אפשר להשתמש בפרומפטים שכבר הוכנו לגימיני.
- X Bot ו-Soldier של Mixamo: מותר להשתמש בהם במשחק, אבל לא להפיץ את קובצי המודל עצמם. בפרויקט Unreal כדאי להוריד אותם מחדש מ-mixamo.com כ-FBX (פירוט ב-LICENSES).
- פיצ'רים אונליין (אירועים חיים, דו-קרב P2P, סנכרון, התחברות) תלויים בשירותים של גרסת הווב ולא נכללים.
