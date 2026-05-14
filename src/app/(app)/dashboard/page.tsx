import { TopBar } from "@/components/nav/TopBar";
import { HeroCard } from "@/components/dashboard/HeroCard";
import { StatsGrid } from "@/components/dashboard/StatsGrid";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import { TodayTasks } from "@/components/dashboard/TodayTasks";
import { HabitsToday } from "@/components/dashboard/HabitsToday";
import { AchievementsRow } from "@/components/dashboard/AchievementsRow";
import { GoalsRail } from "@/components/dashboard/GoalsRail";
import { ActivityHeatmap } from "@/components/dashboard/ActivityHeatmap";
import { CoachWidget } from "@/components/dashboard/CoachWidget";
import { DailyQuests } from "@/components/dashboard/DailyQuests";
import { InsightsCard } from "@/components/dashboard/InsightsCard";
import { ProExpiryBanner } from "@/components/ui/ProExpiryBanner";
import { OnboardingBanner } from "@/components/dashboard/OnboardingBanner";

export default function DashboardPage() {
  return (
    <>
      <TopBar title="Dashboard" subtitle="Tu vida, hoy mismo" />

      <ProExpiryBanner />
      <OnboardingBanner />

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-8 space-y-4">
          <HeroCard />
          <DailyQuests />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <WeeklyChart />
            <CoachWidget />
          </div>
          <StatsGrid />
          <InsightsCard />
          <ActivityHeatmap />
          <AchievementsRow />
        </div>

        <div className="col-span-12 lg:col-span-4 space-y-4">
          <TodayTasks />
          <HabitsToday />
          <GoalsRail />
        </div>
      </div>
    </>
  );
}
