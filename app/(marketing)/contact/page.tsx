import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/marketing/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/marketing/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez l'équipe NEYAM.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero eyebrow="Contact" title="Une question ? Écrivez-nous" />

      <section className="py-16">
        <Container className="max-w-xl">
          <Card>
            <CardContent>
              <ContactForm />
            </CardContent>
          </Card>
        </Container>
      </section>
    </>
  );
}
