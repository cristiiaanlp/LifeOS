import {
  LayoutDashboard,
  Flame,
  CalendarDays,
  BookOpen,
  Dumbbell,
  PiggyBank,
  Brain,
  Trophy,
  Crown,
} from "lucide-react";

export const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/habits",    label: "Hábitos",   icon: Flame },
  { href: "/planner",   label: "Planner",   icon: CalendarDays },
  { href: "/study",     label: "Estudio",   icon: BookOpen },
  { href: "/fitness",   label: "Fitness",   icon: Dumbbell },
  { href: "/finance",   label: "Finanzas",  icon: PiggyBank },
  { href: "/coach",     label: "Coach IA",  icon: Brain },
  { href: "/profile",   label: "Perfil",    icon: Trophy },
  { href: "/pricing",   label: "Hazte Pro", icon: Crown },
] as const;

export type NavItem = (typeof NAV)[number];
