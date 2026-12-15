import {
  Coins,
  Crown,
  Gamepad2,
  Gem,
  KeyRound,
  Package,
  Shield,
  Sparkles,
  Star,
  Sword,
  Trophy,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIconKey } from "./types";

export const CATEGORY_ICON_MAP: Record<CategoryIconKey, LucideIcon> = {
  gamepad: Gamepad2,
  account: UserRound,
  coins: Coins,
  sword: Sword,
  package: Package,
  gem: Gem,
  shield: Shield,
  crown: Crown,
  sparkles: Sparkles,
  key: KeyRound,
  trophy: Trophy,
  star: Star,
};

export const CATEGORY_ICON_OPTIONS: Array<{
  key: CategoryIconKey;
  label: string;
}> = [
  { key: "gamepad", label: "Gamepad" },
  { key: "account", label: "Akun" },
  { key: "coins", label: "Mata uang" },
  { key: "sword", label: "Pedang" },
  { key: "package", label: "Paket" },
  { key: "gem", label: "Permata" },
  { key: "shield", label: "Perisai" },
  { key: "crown", label: "Mahkota" },
  { key: "sparkles", label: "Kilau" },
  { key: "key", label: "Kunci" },
  { key: "trophy", label: "Trofi" },
  { key: "star", label: "Bintang" },
];

export function getCategoryIcon(key: string | undefined): LucideIcon {
  return CATEGORY_ICON_MAP[(key as CategoryIconKey) ?? "package"] ?? Package;
}
