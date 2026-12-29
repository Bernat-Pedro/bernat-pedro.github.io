import { BudgetView } from "@/components/BudgetView";
import { meta } from "@/lib/meta";
export const metadata = meta("Travel budget", "A travel budget calculator with estimates, actual spending, a daily average and live exchange rates.", "/budget/", "marrakech-souk");
export default function Page() { return <BudgetView />; }
