import { redirect } from "next/navigation";

export default function SettingsAccessTokensPage() {
  redirect("/dashboard/api-manager");
}
