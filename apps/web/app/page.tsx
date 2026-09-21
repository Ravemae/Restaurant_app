import { Events } from "@/components/site/events"
import { Experience } from "@/components/site/experience"
import { FindUs } from "@/components/site/find-us"
import { Gym } from "@/components/site/gym"
import { Hero } from "@/components/site/hero"
import { LocationMap } from "@/components/site/location-map"
import { Moments } from "@/components/site/moments"
import { ScanMenu } from "@/components/site/scan-menu"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { Swim } from "@/components/site/swim"
import { TasteMenu } from "@/components/site/taste-menu"
import { Testimonials } from "@/components/site/testimonials"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Experience />
        <TasteMenu />
        <ScanMenu />
        <Moments />
        <Testimonials />
        <Swim />
        <Gym />
        <Events />
        <FindUs />
        <LocationMap />
      </main>
      <SiteFooter />
    </>
  )
}
