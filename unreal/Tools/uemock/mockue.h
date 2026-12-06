#pragma once
// A tiny stand-in for the Unreal headers, only to syntax-check the kit's C++ with g++ (not a real engine).
#include <cstdint>
#include <cmath>
#include <vector>
#include <algorithm>
#include <initializer_list>
#include <type_traits>
#define UCLASS(...)
#define USTRUCT(...)
#define UENUM(...)
#define UPROPERTY(...)
#define UFUNCTION(...)
#define GENERATED_BODY() public: static class UClass* StaticClass(){return nullptr;}
#define OVERDRIVE_API
#define TEXT(x) L##x
#define DECLARE_LOG_CATEGORY_EXTERN(a,b,c) extern int a;
#define DEFINE_LOG_CATEGORY(a) int a;
#define UE_LOG(...) do{}while(0)
#define IMPLEMENT_PRIMARY_GAME_MODULE(...)
#define RETURN_QUICK_DECLARE_CYCLE_STAT(a,b) return TStatId();
#define DECLARE_DYNAMIC_MULTICAST_DELEGATE(N) struct N { void Broadcast(){} template<class U, class F> void AddDynamic(U*, F){} };
#define DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(N, T1, n1) struct N { void Broadcast(T1){} template<class U, class F> void AddDynamic(U*, F){} };
#define UE_PI (3.14159265f)
#define UE_HALF_PI (1.57079632679f)
#define UE_TWO_PI (6.28318530718f)
using int32 = int32_t; using uint8 = uint8_t; using int64 = int64_t; using TCHAR = wchar_t;
struct FString { FString(){} FString(const TCHAR*){} template<class... A> static FString Printf(const TCHAR*, A...){return FString();} FString ToUpper() const {return *this;} const TCHAR* operator*() const {return L"";} };
struct FName { FName(){} FName(const TCHAR*){} bool operator==(const FName&) const {return true;} bool operator!=(const FName&) const {return false;} bool IsNone() const {return true;} FString ToString() const {return FString();} };
#define NAME_None FName()
struct FText {};
struct FVector2D { float X=0,Y=0; FVector2D(){} FVector2D(float x,float y):X(x),Y(y){} static const FVector2D ZeroVector;
  FVector2D operator+(const FVector2D& o) const {return {X+o.X,Y+o.Y};} FVector2D operator-(const FVector2D& o) const {return {X-o.X,Y-o.Y};}
  FVector2D operator*(float s) const {return {X*s,Y*s};} FVector2D operator/(float s) const {return {X/s,Y/s};}
  FVector2D& operator+=(const FVector2D& o){X+=o.X;Y+=o.Y;return *this;} FVector2D& operator-=(const FVector2D& o){X-=o.X;Y-=o.Y;return *this;} FVector2D& operator*=(float s){X*=s;Y*=s;return *this;}
  float Size() const {return std::sqrt(X*X+Y*Y);} float SizeSquared() const {return X*X+Y*Y;} bool IsNearlyZero() const {return Size()<1e-4f;}
  static float Distance(const FVector2D& a,const FVector2D& b){return (a-b).Size();} };
struct FVector { float X=0,Y=0,Z=0; FVector(){} explicit FVector(float s):X(s),Y(s),Z(s){} FVector(float x,float y,float z):X(x),Y(y),Z(z){} static const FVector ZeroVector, UpVector;
  FVector operator+(const FVector& o) const {return {X+o.X,Y+o.Y,Z+o.Z};} FVector operator*(float s) const {return {X*s,Y*s,Z*s};} };
struct FRotator { FRotator(){} FRotator(float,float,float){} static const FRotator ZeroRotator; };
struct FTransform { FTransform(){} FTransform(const FRotator&, const FVector&, const FVector&){} };
struct FColor { uint8 R=0,G=0,B=0,A=0; static const FColor White; };
struct FLinearColor { FLinearColor(){} FLinearColor(float,float,float,float=1.f){} static const FLinearColor White, Yellow; };
struct FMath { template<class T> static T Min(T a,T b){return a<b?a:b;} template<class T> static T Max(T a,T b){return a>b?a:b;} template<class T> static T Clamp(T v,T a,T b){return v<a?a:v>b?b:v;}
  template<class T> static T Abs(T v){return v<0?-v:v;} static float Sin(float v){return std::sin(v);} static float Cos(float v){return std::cos(v);} static float Atan2(float y,float x){return std::atan2(y,x);}
  static float Exp(float v){return std::exp(v);} static float Pow(float a,float b){return std::pow(a,b);} template<class T> static T Lerp(T a,T b,float t){return a+(b-a)*t;}
  static float RadiansToDegrees(float r){return r*57.29f;} static float FindDeltaAngleRadians(float a,float b){return b-a;} static int32 RoundToInt(float v){return (int32)v;} static double RoundToDouble(double v){return v;} static int32 Rand(){return 0;} };
struct FRandomStream { void Initialize(int32){} float FRand() const {return 0.5f;} int32 RandHelper(int32 n) const {return 0;} };
template<class K, class V> struct TPair { K Key; V Value; };
template<class T> struct TArray { std::vector<T> v; TArray(){} TArray(std::initializer_list<T> l):v(l){} int32 Num() const {return (int32)v.size();} int32 Add(const T& x){v.push_back(x);return Num()-1;}
  void Reset(){v.clear();} void RemoveAtSwap(int32 i){v.erase(v.begin()+i);} template<class P> int32 RemoveAll(P p){auto n=v.size(); v.erase(std::remove_if(v.begin(),v.end(),p),v.end()); return (int32)(n-v.size());}
  void Append(const TArray& o){v.insert(v.end(),o.v.begin(),o.v.end());} bool IsValidIndex(int32 i) const {return i>=0&&i<Num();} T& operator[](int32 i){return v[i];} const T& operator[](int32 i) const {return v[i];}
  auto begin(){return v.begin();} auto end(){return v.end();} auto begin() const {return v.begin();} auto end() const {return v.end();} };
template<class K, class V> struct TMap { std::vector<TPair<K,V>> v; V* Find(const K&){return v.empty()?nullptr:&v[0].Value;} const V* Find(const K&) const {return v.empty()?nullptr:&v[0].Value;} void Add(const K& k,const V& x){v.push_back({k,x});}
  auto begin() const {return v.begin();} auto end() const {return v.end();} };
template<class T> struct TSet { std::vector<T> v; bool Contains(const T&) const {return false;} void Add(const T& x){v.push_back(x);} void Remove(const T&){} int32 Num() const {return (int32)v.size();} void Reset(){v.clear();}
  struct It { std::vector<T>* p; size_t i; explicit operator bool() const {return i<p->size();} void operator++(){++i;} T& operator*(){return (*p)[i];} T* operator->(){return &(*p)[i];} void RemoveCurrent(){} };
  It CreateIterator(){return It{&v,0};} };
class UClass;
class UWorld;
class UObject { public: virtual ~UObject(){} UWorld* GetWorld() const {return nullptr;} FString GetName() const {return FString();} };
template<class T> struct TWeakObjectPtr { T* p=nullptr; TWeakObjectPtr(){} TWeakObjectPtr(T* x):p(x){} T* Get() const {return p;} bool IsValid() const {return p!=nullptr;} T* operator->() const {return p;} bool operator==(const TWeakObjectPtr& o) const {return p==o.p;} };
template<class T> struct TObjectPtr { T* p=nullptr; TObjectPtr(){} TObjectPtr(T* x):p(x){} operator T*() const {return p;} T* Get() const {return p;} T* operator->() const {return p;} explicit operator bool() const {return p;} };
template<class T> struct TSubclassOf { UClass* c=nullptr; TSubclassOf(){} TSubclassOf(UClass* x):c(x){} };
template<class T> struct TSoftObjectPtr { T* LoadSynchronous() const {return nullptr;} };
template<class T> struct TSoftClassPtr { UClass* LoadSynchronous() const {return nullptr;} };
template<class T> T* NewObject(UObject*, const TCHAR* = nullptr){return new T();}
template<class T> const T* GetDefault(){static T t; return &t;}
template<class T, class U> T* Cast(U* x){return dynamic_cast<T*>(x);}
inline bool IsValid(const UObject* o){return o!=nullptr;}
struct TStatId {};
namespace EWorldType { enum Type { Game, PIE, Editor }; }
namespace ECollisionEnabled { enum Type { NoCollision }; }
namespace ETouchIndex { enum Type { Touch1 }; }
enum class ESpawnActorCollisionHandlingMethod { AlwaysSpawn };
struct FActorSpawnParameters { ESpawnActorCollisionHandlingMethod SpawnCollisionHandlingOverride; };
struct FTableRowBase {};
class UDataTable : public UObject { public: template<class T> T* FindRow(FName, const TCHAR*) const {return nullptr;} };
class UActorComponent : public UObject {};
class USceneComponent : public UActorComponent { public: void SetupAttachment(USceneComponent*){} void SetRelativeLocation(const FVector&){} void SetRelativeRotation(const FRotator&){} void SetCollisionProfileName(const FName&){}
  void SetUsingAbsoluteRotation(bool){} void SetUsingAbsoluteLocation(bool){} void SetCastShadow(bool){} void SetCollisionEnabled(ECollisionEnabled::Type){} void SetRelativeScale3D(const FVector&){} void SetVisibility(bool, bool=false){} };
class UCapsuleComponent : public USceneComponent { public: void InitCapsuleSize(float,float){} };
class USkeletalMeshComponent : public USceneComponent { public: UObject* GetSkeletalMeshAsset() const {return nullptr;} };
class USpringArmComponent : public USceneComponent { public: float TargetArmLength; bool bDoCollisionTest; bool bEnableCameraLag; float CameraLagSpeed; };
class UCameraComponent : public USceneComponent { public: float FieldOfView; };
class UStaticMesh : public UObject {};
class UMaterialInstanceDynamic : public UObject { public: void SetVectorParameterValue(FName, const FLinearColor&){} };
class UStaticMeshComponent : public USceneComponent { public: bool SetStaticMesh(UStaticMesh*){return true;} UMaterialInstanceDynamic* CreateDynamicMaterialInstance(int32){return nullptr;} };
namespace ConstructorHelpers { template<class T> struct FObjectFinder { T* Object=nullptr; FObjectFinder(const TCHAR*){} bool Succeeded() const {return Object!=nullptr;} }; }
class UInstancedStaticMeshComponent : public USceneComponent { public: UStaticMesh* GetStaticMesh() const {return nullptr;} bool SetStaticMesh(UStaticMesh*){return true;} void ClearInstances(){} int32 AddInstance(const FTransform&, bool=false){return 0;} };
struct FActorTickFunction { bool bCanEverTick; };
struct FTimerHandle {};
struct FTimerManager { template<class U> void SetTimerForNextTick(U*, void (U::*)()){} template<class U> void SetTimer(FTimerHandle&, U*, void (U::*)(), float, bool){} };
class AActor : public UObject { public: FActorTickFunction PrimaryActorTick; USceneComponent* RootComponent=nullptr; template<class T> T* CreateDefaultSubobject(const TCHAR*){return new T();}
  void SetActorLocationAndRotation(const FVector&, const FRotator&){} void SetActorScale3D(const FVector&){} void SetActorHiddenInGame(bool){} bool Destroy(){return true;} void SetLifeSpan(float){}
  virtual void BeginPlay(){} FTimerManager& GetWorldTimerManager() const {static FTimerManager t; return t;} };
class UInputComponent : public UObject {};
class AController : public AActor {};
class ULocalPlayer : public UObject { public: template<class T> static T* GetSubsystem(ULocalPlayer*){return nullptr;} };
class APlayerController : public AController { public: bool bShowMouseCursor; ULocalPlayer* GetLocalPlayer() const {return nullptr;} void GetInputTouchState(ETouchIndex::Type, float&, float&, bool&) const {}
  bool GetMousePosition(float&, float&) const {return false;} bool DeprojectScreenPositionToWorld(float,float,FVector&,FVector&) const {return false;} };
class APawn : public AActor { public: AController* Controller=nullptr; virtual void SetupPlayerInputComponent(UInputComponent*){} virtual void NotifyControllerChanged(){} };
class UWorld : public UObject { public: template<class T> T* GetSubsystem() const {return nullptr;} template<class T> T* SpawnActor(){return nullptr;} template<class T> T* SpawnActor(UClass*, const FVector&, const FRotator&, const FActorSpawnParameters&){return nullptr;}
  template<class T, class C> T* SpawnActor(const C&, const FVector&, const FRotator&, const FActorSpawnParameters&){return nullptr;} };
class UTickableWorldSubsystem : public UObject { public: virtual void Tick(float){} virtual TStatId GetStatId() const {return TStatId();} protected: virtual bool DoesSupportWorldType(const EWorldType::Type) const {return true;} };
class UDeveloperSettings : public UObject { public: FName CategoryName; };
class UFont;
class AHUD : public AActor { public: virtual void DrawHUD(){} void DrawText(const FString&, FLinearColor, float, float, UFont* = nullptr, float = 1.f, bool = false){} };
class AGameModeBase : public AActor { public: TSubclassOf<APawn> DefaultPawnClass; TSubclassOf<AHUD> HUDClass; virtual void StartPlay(){} };
enum class EInputActionValueType { Boolean, Axis1D, Axis2D };
class UInputAction : public UObject { public: EInputActionValueType ValueType; };
struct FKey {};
struct EKeys { static const FKey LeftMouseButton, RightMouseButton, Gamepad_FaceButton_Bottom, Gamepad_FaceButton_Right, Gamepad_Left2D, SpaceBar, Gamepad_RightShoulder; static const FKey TouchKeys[11]; };
struct FEnhancedActionKeyMapping {};
class UInputMappingContext : public UObject { public: FEnhancedActionKeyMapping& MapKey(const UInputAction*, FKey){static FEnhancedActionKeyMapping m; return m;} };
struct FInputActionValue { template<class T> T Get() const {return T();} };
enum class ETriggerEvent { Started, Triggered, Completed };
class UEnhancedInputComponent : public UInputComponent { public: template<class U> void BindAction(const UInputAction*, ETriggerEvent, U*, void (U::*)(const FInputActionValue&)){} };
class UEnhancedInputLocalPlayerSubsystem : public UObject { public: void AddMappingContext(const UInputMappingContext*, int32){} };
struct FDefaultGameModuleImpl {};
