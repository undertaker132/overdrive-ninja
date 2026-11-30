# דמויות: פרומפט לקובץ חדש ומתוקן

הקובץ הקודם נכשל כי גמיני בנה כל דמות מקוביות וגלילים, בלי שלד ובלי טקסטורה. יש שתי דרכים לקבל קובץ שעובד:

- **מסלול א' (מומלץ):** גמיני מייצר תמונות, וכלי "תמונה לתלת־ממד" בונה מהן מודל אמיתי עם שלד. כך מקבלים דמויות שנראות כמו במשחק מקצועי.
- **מסלול ב':** גמיני כותב קוד שבונה את הקובץ, אבל הפעם עם שלד, צורות חלקות ובדיקות. זה יחזיר מודלים שאפשר להלביש עליהם אנימציות. הם ייראו פחות טוב ממסלול א', ועדיין טוב בהרבה מהקובץ הקודם.

**בשני המסלולים:** תתחיל ב־**3 דמויות בלבד** (`cyan`, `oni`, `captain`) ותשלח לי. אבדוק אותן במשחק, ורק אחרי שהן עובדות תמשיך לכל ה־98.

---

## מסלול א' (מומלץ): תמונות מגמיני → מודל אמיתי

### שלב 1: הפרומפט לגמיני (מדביקים פעם אחת)
```
You are preparing reference images for an image-to-3D tool, for the game OVERDRIVE: CYBER SLASH (neon cyberpunk ninja action, stylized anime look like a premium anime action game, not photoreal).

I will attach one character picture at a time (from my 2d/ folder) and give its id. For EACH character, generate exactly ONE image with these rules — they are required by the 3D tool:
- The SAME character as the attached picture: same face, hair, costume, colors, accessories.
- Full body, FRONT view, strict T-POSE: arms straight out horizontally, palms down, fingers together, legs straight and slightly apart, looking straight ahead.
- NO weapon in the hands, nothing held. Hats, masks, horns, ears, wings, tails, capes and hair stay.
- Pure WHITE background, no floor, no shadow, no text, no logo, no other characters, no props.
- Even flat studio lighting from the front, no strong rim light, no glow bloom on the background (neon lines on the costume are fine).
- Square image 2048 x 2048 (or the largest square you can), the character centered, filling about 85% of the height, nothing cut off (feet, hands, wing tips and hat all inside the frame).
- Clean readable shapes: big silhouette features, clear color blocks, thin neon trim lines on dark armor/cloth.
Also make a second image of the same character from the BACK in the same T-pose and framing.
Name them in your answer as <id>_front and <id>_back.
```
אחר כך, לכל דמות: מצרפים את התמונה שלה מתיקיית `2d` וכותבים רק:
```
id: cyan
```

### שלב 2: מתמונה למודל (Tripo או Meshy)
1. **Image to 3D** (בשני הכלים יש מכסה חינמית):
   - מעלים את `<id>_front`.
   - אם הכלי מאפשר כמה זוויות (multi-view), מעלים גם את `<id>_back`.
2. **איכות:**
   - טקסטורה ברזולוציה הכי גבוהה (HD / 2K)
   - צורה "Standard" או "Detailed"
   - בין **10,000 ל־30,000 משולשים** (Faces / Polycount)
3. **שלד:**
   - **Tripo:** כפתור **Auto Rig** → Humanoid.
   - **Meshy:** כפתור **Rig / Animate** → Humanoid.
   - אם אין בכלי, מורידים FBX ומעלים ל־**Mixamo** (חינמי). Auto-Rigger → Download → Format **FBX** או **GLB**, Pose **T-pose**, **With Skin**, בלי אנימציה.
4. **ייצוא:** קובץ **GLB**. שם הקובץ בדיוק `<id>.glb`, למשל `cyan.glb`.

---

## מסלול ב': גמיני בונה את הקובץ בעצמו (מתוקן)

אם אתה רוצה לבקש מגמיני שוב קובץ ZIP מוכן, השתמש בפרומפט הזה. הוא מתקן את כל מה שהשתבש בקובץ הקודם: אין שלד, קוביות במקום צורות, אין טקסטורה ואין בדיקות.
```
Write ONE self-contained HTML page (three.js r160 from a CDN, plus GLTFExporter and JSZip from a CDN) that, when I open it and press a button, generates and downloads a ZIP named overdrive-heroes-v2.zip with one .glb per character listed in characters.json (I will paste it). Start with ONLY these 3 ids: cyan, oni, captain. The models are for the game OVERDRIVE: CYBER SLASH and must follow EVERY rule below; the page must check the rules and print a report.

SKELETON (required — the game plays its own animations on it):
- A real THREE.Skeleton with these exact bone names and hierarchy (Mixamo standard):
  mixamorig:Hips > mixamorig:Spine > mixamorig:Spine1 > mixamorig:Spine2 > mixamorig:Neck > mixamorig:Head > mixamorig:HeadTop_End
  mixamorig:Spine2 > mixamorig:LeftShoulder > mixamorig:LeftArm > mixamorig:LeftForeArm > mixamorig:LeftHand (same for Right)
  mixamorig:Hips > mixamorig:LeftUpLeg > mixamorig:LeftLeg > mixamorig:LeftFoot > mixamorig:LeftToeBase (same for Right)
- Bind pose = strict T-POSE (arms straight out along ±X, palms down). Y up, the character faces +Z, feet on y = 0, total height 1.80 m (oni and heavy bodies up to 2.0 m).
- ONE THREE.SkinnedMesh per character (all body parts merged into it), every vertex skinned (skinIndex/skinWeight) to the bone of its body part (weight 1.0 is fine; blend 2 bones at the elbows, knees, shoulders and neck). No part may float unattached.

SHAPE (no boxes):
- Build the body from smooth, rounded forms: CapsuleGeometry / LatheGeometry / TubeGeometry along the limbs, SphereGeometry for joints, ExtrudeGeometry with bevel for armor plates, then merge. At least 12 radial segments on every round part. No plain BoxGeometry for any body part (boxes are allowed only for small armor greebles, with bevel).
- Heroic anime proportions (7.5 heads tall), clear neck, shoulders, waist, hands with a thumb, feet with toes.
- Each character's identity from its description (hat, mask, horns, ears, wings, tail, cape, hair) as smooth shapes, also skinned to the right bone (hat/hair/mask -> Head, wings/cape -> Spine2, tail -> Hips).
- 8,000 to 20,000 triangles per character.

MATERIALS AND TEXTURE:
- MeshStandardMaterial with a generated CanvasTexture (1024 px) as map and an EMISSIVE map: dark matte base in the character's colors, with thin glowing neon lines (seams, trims, visor) drawn in mainColor and accentColor. Glow only on the lines, never the whole body. UVs must exist on every vertex.

NO WEAPON in the hands (weapons are separate files in the game).

EXPORT:
- GLTFExporter, binary: true, one <id>.glb per character, include the skin and the skeleton, no animations, no lights, no camera.

SELF-CHECK — before zipping, the page loads each exported .glb back with GLTFLoader and prints for each: bone count and the missing bone names (must be 0 missing), triangle count, height in meters, whether every vertex has a skin weight > 0, whether it has UVs, map and emissiveMap. If any check fails, it says FAIL in red and does not include that file.
Also show a live preview of each character slowly turning, and play a simple test animation (raise both arms, then walk-cycle the legs by rotating the bones) to prove the skinning works.
```
אחרי זה תדביק את תוכן `characters.json`. כשיעבוד על 3 הדמויות, כתוב לו: `now do all 98 ids`.

---

## מה להחזיר לי
- **ZIP עם תיקייה `heroes/`** ובתוכה `<id>.glb` לכל דמות. אם הורדת מ־Mixamo, גם `<id>.fbx` בסדר.
- **מסלול א':** צרף גם את תמונות ה־front וה־back. הן עוזרות לי לבדוק התאמה.
- **מסלול ב':** צרף צילום מסך של דוח הבדיקה שהדף מדפיס.

**מה אני עושה עם זה:**
1. מחבר לכל דמות את האנימציות של המשחק: הליכה, ריצה, דאש, קומבו, הדיפה, פגיעה, ניצחון.
2. מצמיד את הנשק ליד.
3. מוסיף קו מתאר וזוהר ניאון.
4. בודק בכל מצבי הגרפיקה ובטלפון.
5. מעלה.
