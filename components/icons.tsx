"use client";

// App-wide icon set, powered by Hugeicons (https://hugeicons.com, free stroke-rounded set).
// Each export keeps a short semantic name so screens never import icon packages directly —
// swapping a glyph is a one-line change here.

import type { CSSProperties } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  Add01Icon,
  Airplane01Icon,
  ArrowDown01Icon,
  ArrowDown02Icon,
  ArrowLeft02Icon,
  ArrowReloadHorizontalIcon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  BedIcon,
  BookOpen01Icon,
  Bookmark02Icon,
  Building03Icon,
  Calendar03Icon,
  Call02Icon,
  Cancel01Icon,
  Cash01Icon,
  Clock01Icon,
  Coins01Icon,
  Copy01Icon,
  CpuIcon,
  Delete02Icon,
  DropletIcon,
  File01Icon,
  FireIcon,
  FlashIcon,
  HeartCheckIcon,
  Home01Icon,
  IdentityCardIcon,
  Invoice01Icon,
  LifebuoyIcon,
  Location01Icon,
  Luggage01Icon,
  MapsIcon,
  Mic01Icon,
  Moon02Icon,
  MountainIcon,
  PencilEdit02Icon,
  PlugSocketIcon,
  PoliceCarIcon,
  Refresh01Icon,
  SecurityCheckIcon,
  Settings02Icon,
  SidebarLeft01Icon,
  SidebarLeftIcon,
  SnowIcon,
  SparklesIcon,
  StopIcon,
  Sun03Icon,
  SunCloud02Icon,
  SunsetIcon,
  Tick02Icon,
  Upload02Icon,
  UserGroupIcon,
  VolumeHighIcon,
  Wallet01Icon,
  WifiOff01Icon,
  Restaurant01Icon,
  Hotel01Icon,
  Car01Icon,
  Ticket01Icon,
  ShoppingBag01Icon,
  MoreHorizontalIcon,
  TShirtIcon,
  ShampooIcon,
  LaptopIcon,
  Medicine02Icon,
  PackageIcon,
  Exchange01Icon,
  Backpack01Icon,
  Briefcase01Icon,
  Analytics01Icon,
  Navigation03Icon,
} from "@hugeicons/core-free-icons";

export interface IconProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}

function make(icon: IconSvgElement, name: string) {
  const Icon = ({ size = 24, strokeWidth = 1.6, className, style }: IconProps) => (
    <HugeiconsIcon icon={icon} size={size} strokeWidth={strokeWidth} color="currentColor" className={className} style={style} aria-hidden />
  );
  Icon.displayName = name;
  return Icon;
}

// Navigation & actions
export const Home = make(Home01Icon, "Home");
export const Sparkles = make(SparklesIcon, "Sparkles");
export const CalendarDays = make(Calendar03Icon, "CalendarDays");
export const Luggage = make(Luggage01Icon, "Luggage");
export const Wallet = make(Wallet01Icon, "Wallet");
export const LifeBuoy = make(LifebuoyIcon, "LifeBuoy");
export const Map = make(MapsIcon, "Map");
export const Settings = make(Settings02Icon, "Settings");
export const Plus = make(Add01Icon, "Plus");
export const X = make(Cancel01Icon, "X");
export const Check = make(Tick02Icon, "Check");
export const Pencil = make(PencilEdit02Icon, "Pencil");
export const Trash2 = make(Delete02Icon, "Trash2");
export const Upload = make(Upload02Icon, "Upload");
export const Copy = make(Copy01Icon, "Copy");
export const Bookmark = make(Bookmark02Icon, "Bookmark");
export const RefreshCw = make(Refresh01Icon, "RefreshCw");
export const RotateCcw = make(ArrowReloadHorizontalIcon, "RotateCcw");
export const PanelLeftClose = make(SidebarLeft01Icon, "PanelLeftClose");
export const PanelLeftOpen = make(SidebarLeftIcon, "PanelLeftOpen");

// Arrows
export const ArrowRight = make(ArrowRight02Icon, "ArrowRight");
export const ArrowLeft = make(ArrowLeft02Icon, "ArrowLeft");
export const ArrowUp = make(ArrowUp02Icon, "ArrowUp");
export const ArrowDown = make(ArrowDown02Icon, "ArrowDown");
export const ChevronDown = make(ArrowDown01Icon, "ChevronDown");

// Voice & theme
export const Mic = make(Mic01Icon, "Mic");
export const Square = make(StopIcon, "Square");
export const Volume2 = make(VolumeHighIcon, "Volume2");
export const Moon = make(Moon02Icon, "Moon");
export const Sun = make(Sun03Icon, "Sun");
export const Cpu = make(CpuIcon, "Cpu");

// Travel & places
export const Plane = make(Airplane01Icon, "Plane");
export const MapPin = make(Location01Icon, "MapPin");
export const Mountain = make(MountainIcon, "Mountain");
export const Sunset = make(SunsetIcon, "Sunset");
export const Users = make(UserGroupIcon, "Users");
export const BedDouble = make(BedIcon, "BedDouble");
export const Building2 = make(Building03Icon, "Building2");
export const IdCard = make(IdentityCardIcon, "IdCard");
export const ShieldCheck = make(SecurityCheckIcon, "ShieldCheck");
export const FileText = make(File01Icon, "FileText");
export const BookOpen = make(BookOpen01Icon, "BookOpen");
export const Clock = make(Clock01Icon, "Clock");

// Weather
export const Cloud = make(SunCloud02Icon, "Cloud");
export const CloudSun = make(SunCloud02Icon, "CloudSun");
export const Snowflake = make(SnowIcon, "Snowflake");
export const Droplet = make(DropletIcon, "Droplet");

// Money
export const Banknote = make(Cash01Icon, "Banknote");
export const HandCoins = make(Coins01Icon, "HandCoins");
export const Receipt = make(Invoice01Icon, "Receipt");

// Utilities & SOS
export const Plug = make(PlugSocketIcon, "Plug");
export const Zap = make(FlashIcon, "Zap");
export const Phone = make(Call02Icon, "Phone");
export const Siren = make(PoliceCarIcon, "Siren");
export const Flame = make(FireIcon, "Flame");
export const HeartPulse = make(HeartCheckIcon, "HeartPulse");
export const WifiOff = make(WifiOff01Icon, "WifiOff");
export const Navigation = make(Navigation03Icon, "Navigation");
export const Exchange = make(Exchange01Icon, "Exchange");
export const Analytics = make(Analytics01Icon, "Analytics");

// Expense categories
export const Food = make(Restaurant01Icon, "Food");
export const Stay = make(Hotel01Icon, "Stay");
export const Transport = make(Car01Icon, "Transport");
export const Activity = make(Ticket01Icon, "Activity");
export const Shopping = make(ShoppingBag01Icon, "Shopping");
export const More = make(MoreHorizontalIcon, "More");

// Packing categories & bags
export const Clothing = make(TShirtIcon, "Clothing");
export const Toiletries = make(ShampooIcon, "Toiletries");
export const Electronics = make(LaptopIcon, "Electronics");
export const Health = make(Medicine02Icon, "Health");
export const Package = make(PackageIcon, "Package");
export const Backpack = make(Backpack01Icon, "Backpack");
export const Briefcase = make(Briefcase01Icon, "Briefcase");
