"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createCompanyAction } from "@/lib/actions/companies";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/ui/submit-button";
import { Alert } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { CAMEROON_CITIES } from "@/lib/constants";
import type { ActionResult } from "@/types";

const initialState: ActionResult<string> | null = null;

export function CreateCompanyOnboarding() {
  const [state, formAction] = useActionState(createCompanyAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push("/entreprise");
      router.refresh();
    }
  }, [state, router]);

  const fieldError = (name: string) =>
    state?.success === false ? state.fieldErrors?.[name]?.[0] : undefined;

  return (
    <div className="min-h-screen bg-neyam-surface">
      <div className="border-b border-neyam-border bg-white">
        <Container className="flex h-16 items-center">
          <Logo size={28} />
        </Container>
      </div>
      <Container className="max-w-2xl py-10">
        <Card>
          <CardHeader>
            <CardTitle>Créer votre espace entreprise</CardTitle>
            <CardDescription>
              Renseignez les informations de votre entreprise pour accéder au tableau de bord
              NEYAM Emploi. Un administrateur vérifiera votre entreprise avant que vous puissiez
              publier des offres.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={formAction} className="space-y-6">
              {state && !state.success && !state.fieldErrors && (
                <Alert variant="error">{state.error}</Alert>
              )}

              <Field label="Nom de l'entreprise" htmlFor="name" error={fieldError("name")} required>
                <Input id="name" name="name" required />
              </Field>

              <Field label="Secteur d'activité" htmlFor="industry" error={fieldError("industry")} hint="Optionnel">
                <Input id="industry" name="industry" />
              </Field>

              <Field label="Description" htmlFor="description" error={fieldError("description")} hint="Optionnel">
                <Textarea id="description" name="description" rows={4} />
              </Field>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Ville" htmlFor="city" error={fieldError("city")} hint="Optionnel">
                  <Select id="city" name="city" defaultValue="">
                    <option value="">Sélectionnez une ville</option>
                    {CAMEROON_CITIES.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Quartier" htmlFor="district" error={fieldError("district")} hint="Optionnel">
                  <Input id="district" name="district" />
                </Field>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Téléphone" htmlFor="phone" error={fieldError("phone")} hint="Optionnel">
                  <Input id="phone" name="phone" type="tel" />
                </Field>
                <Field label="E-mail professionnel" htmlFor="email" error={fieldError("email")} hint="Optionnel">
                  <Input id="email" name="email" type="email" />
                </Field>
              </div>

              <Field label="Site web" htmlFor="website" error={fieldError("website")} hint="Optionnel">
                <Input id="website" name="website" type="url" placeholder="https://" />
              </Field>

              <Field
                label="Numéro d'immatriculation (RCCM)"
                htmlFor="registrationNumber"
                error={fieldError("registrationNumber")}
                hint="Optionnel — accélère la vérification"
              >
                <Input id="registrationNumber" name="registrationNumber" />
              </Field>

              <SubmitButton pendingLabel="Création en cours..." size="lg">
                Créer mon entreprise
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}
