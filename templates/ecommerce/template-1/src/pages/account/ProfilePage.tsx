import { useState, type FormEvent } from "react";
import { Button, FormField, Input, Select, Switch, Text } from "@tantuui/react";
import { PageHeader } from "../../components/common/PageHeader";
import { AppearancePanel } from "../../components/common/AppearanceMenu";
import { useToast } from "../../components/common/Toast";

export function ProfilePage() {
  const toast = useToast();
  const [news, setNews] = useState(true);
  const [sms, setSms] = useState(false);
  const save = (e: FormEvent) => { e.preventDefault(); toast.show("Profile saved"); };
  return (
    <>
      <PageHeader title="My Profile" description="Manage your personal details and preferences." crumbs={[{ label: "Home", to: "/" }, { label: "Account" }, { label: "Profile" }]} />
      <div className="card profile-head">
        <span className="avatar" aria-hidden="true">PK</span>
        <div><Text as="h2" weight="bold" size="lg">Pawan Kumar</Text><Text as="p" size="sm" color="secondary">pawan@example.com · Member since 2024</Text></div>
      </div>
      <form className="card form-grid" onSubmit={save}>
        <FormField label="Full name" htmlFor="p-name"><Input id="p-name" defaultValue="Pawan Kumar" autoComplete="name" /></FormField>
        <FormField label="Email" htmlFor="p-email"><Input id="p-email" type="email" defaultValue="pawan@example.com" autoComplete="email" /></FormField>
        <FormField label="Mobile" htmlFor="p-phone"><Input id="p-phone" type="tel" defaultValue="+91 98765 43210" autoComplete="tel" /></FormField>
        <FormField label="Gender" htmlFor="p-gender">
          <Select id="p-gender" defaultValue="male"><option value="male">Male</option><option value="female">Female</option><option value="other">Prefer not to say</option></Select>
        </FormField>
        <div className="form-grid__full step-actions"><Button type="submit" intent="primary">Save changes</Button></div>
      </form>
      <section className="card stack" aria-label="Preferences">
        <Text as="h2" weight="bold">Preferences</Text>
        <AppearancePanel />
        <Switch label="Email offers and updates" checked={news} onChange={setNews} />
        <Switch label="SMS order alerts" checked={sms} onChange={setSms} />
      </section>
    </>
  );
}
