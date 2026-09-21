/**
 * Single source of truth for every piece of copy, price, link and image on the
 * home page. Editing this file is enough to re-content the site — no component
 * needs to be touched.
 */

import type { StaticImageData } from "next/image"

import imgExpDine from "@public/images/exp-dine.jpg"
import imgExpDrink from "@public/images/exp-drink.jpg"
import imgExpEvents from "@public/images/exp-events.jpg"
import imgExpSwim from "@public/images/exp-swim.jpg"
import imgExpTrain from "@public/images/exp-train.jpg"
import imgMenuBlackRussian from "@public/images/menu-black-russian.jpg"
import imgMenuChickenEscalope from "@public/images/menu-chicken-escalope.jpg"
import imgMenuChickenWings from "@public/images/menu-chicken-wings.jpg"
import imgMenuCocktailRed from "@public/images/menu-cocktail-red.jpg"
import imgMenuFishFingers from "@public/images/menu-fish-fingers.jpg"
import imgMenuMojito from "@public/images/menu-mojito.jpg"
import imgMenuPanFriedSteak from "@public/images/menu-pan-fried-steak.jpg"
import imgMenuSteak from "@public/images/menu-steak.jpg"
import imgMenuTequilaSunrise from "@public/images/menu-tequila-sunrise.jpg"
import imgMoment1 from "@public/images/moment-1.jpg"
import imgMoment2 from "@public/images/moment-2.jpg"
import imgMoment3 from "@public/images/moment-3.jpg"
import imgMoment4 from "@public/images/moment-4.jpg"
import imgMoment5 from "@public/images/moment-5.jpg"
import imgMoment6 from "@public/images/moment-6.jpg"
import imgMomentGuestDining from "@public/images/moment-guest-dining.jpg"

export const site = {
  name: "The Clubhouse",
  tagline: "Where You Belong",
  strapline: "Good Food. Good Drinks. Good Energy.",
  location: "Life Camp, Abuja",
  address: {
    line1: "TAK Continental Estate",
    line2: "(formerly Strabag Life Camp)",
    line3: "No. 11 Aliyu Mohammed Road",
    line4: "Life Camp, Abuja",
  },
  // Google Maps link for the "Find us" card and the address block.
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=TAK+Continental+Estate+Aliyu+Mohammed+Road+Life+Camp+Abuja",
  phones: ["0807 704 0404", "0809 444 8844"],
  email: "theclubhouseabuja@gmail.com",
  // Nigerian numbers in international form, digits only — required by wa.me.
  whatsapp: "2348077040404",
  social: {
    handle: "@theclubhouseabuja",
    instagram: "https://instagram.com/theclubhouseabuja",
    facebookName: "The Clubhouse Restaurant & Resort",
    facebook: "https://facebook.com/theclubhouseabuja",
    tiktok: "https://tiktok.com/@theclubhouseabuja",
  },
  hours: [
    {
      label: "Restaurant (Kitchen)",
      rows: [
        { days: "Mon", time: "11AM – 11.15PM" },
        { days: "Tue – Sun", time: "10AM – 11.15PM" },
      ],
    },
    {
      label: "Bar",
      rows: [
        { days: "Mon", time: "11AM – Midnight" },
        { days: "Tue – Sun", time: "10AM – Midnight" },
      ],
    },
  ],
}

/** Builds a wa.me deep link with a pre-filled first message. */
const whatsappLink = (message: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`

export const reserveUrl = whatsappLink(
  "Hello The Clubhouse! I would like to reserve a table."
)
export const enquireGymUrl = whatsappLink(
  "Hello The Clubhouse! I would like to know more about gym membership."
)
export const planEventUrl = whatsappLink(
  "Hello The Clubhouse! I would like to plan an event."
)
export const chatUrl = whatsappLink("Hello The Clubhouse!")

export const navLinks = [
  { label: "Home", href: "#top" },
  { label: "Menu", href: "#menu" },
  { label: "About", href: "#experience" },
  { label: "Gym", href: "#gym" },
  { label: "Events", href: "#events" },
  { label: "Contact", href: "#contact" },
]

/* -------------------------------------------------------------------------- */
/*  A Complete Experience                                                      */
/* -------------------------------------------------------------------------- */

export type ExperienceCard = {
  title: string
  description: string
  image: StaticImageData
  /** "cream" renders a light card instead of a photo with a dark overlay. */
  tone: "photo" | "cream"
  /** CSS object-position, for photos whose subject is off-centre. */
  focus?: string
}

export const experiences: ExperienceCard[] = [
  {
    title: "Dine",
    description: "International cuisine, local favourites and more.",
    image: imgExpDine,
    tone: "photo",
    // The steak sits low in the frame; keep it, not the fries, in shot.
    focus: "50% 72%",
  },
  {
    title: "Drink",
    description: "Signature cocktails, fine wines and a vibrant bar.",
    image: imgExpDrink,
    tone: "photo",
  },
  {
    title: "Swim",
    description: "Poolside dining and relaxation.",
    image: imgExpSwim,
    tone: "photo",
  },
  {
    title: "Train",
    description: "A fully equipped gym for members and guests.",
    image: imgExpTrain,
    tone: "photo",
  },
  {
    title: "Events",
    description: "Birthdays, corporate events, weddings and private parties.",
    image: imgExpEvents,
    tone: "cream",
  },
]

/* -------------------------------------------------------------------------- */
/*  A Taste of The Clubhouse                                                   */
/* -------------------------------------------------------------------------- */

export type MenuItem = {
  name: string
  /** Whole Naira. Formatted at render time. */
  price: number
  category: "Kitchen" | "Bar"
  /** Drop a photo in assets/images and import it above to replace the placeholder. */
  image: StaticImageData | null
}

// The reel carries a single item still awaiting a photo, kept near the
// front so its placeholder reads as a gap being filled rather than a hole.
// Prices follow the April 2026 printed menu.
export const menuHighlights: MenuItem[] = [
  { name: "Imported Steak", price: 47500, category: "Kitchen", image: imgMenuSteak },
  { name: "The Clubhouse Burger", price: 19000, category: "Kitchen", image: null },
  { name: "Fish Fingers", price: 8500, category: "Kitchen", image: imgMenuFishFingers },
  { name: "BBQ Wings", price: 12500, category: "Kitchen", image: imgMenuChickenWings },
  { name: "Jolly Rancher", price: 13000, category: "Bar", image: imgMenuCocktailRed },
  { name: "Pan-Fried Steak", price: 19000, category: "Kitchen", image: imgMenuPanFriedSteak },
  { name: "Mojito", price: 12000, category: "Bar", image: imgMenuMojito },
  { name: "Black Russian", price: 12000, category: "Bar", image: imgMenuBlackRussian },
  { name: "Chicken Escalope", price: 21000, category: "Kitchen", image: imgMenuChickenEscalope },
  { name: "Tequila Sunrise", price: 12000, category: "Bar", image: imgMenuTequilaSunrise },
]

export const formatNaira = (value: number) => `₦${value.toLocaleString("en-NG")}`

/* -------------------------------------------------------------------------- */
/*  Scan-to-view menu                                                          */
/* -------------------------------------------------------------------------- */

/** Where the QR code points. Swap for your live digital-menu URL. */
export const menuUrl = "https://theclubhouseabuja.com/menu"

export const scanSteps = ["Scan", "Browse", "Choose", "Enjoy"]

/* -------------------------------------------------------------------------- */
/*  Good People. Great Moments.                                                */
/* -------------------------------------------------------------------------- */

export type Moment = {
  image: StaticImageData
  alt: string
  /**
   * The photo's own aspect ratio. Every tile on the wall is the same height
   * and takes its width from this, so guest photos run at their natural shape
   * — portrait or landscape — instead of being cropped to fit.
   */
  aspect: string
}

export const moments: Moment[] = [
  { image: imgMoment1, alt: "Guests sharing dinner by the poolside at night", aspect: "4 / 3" },
  { image: imgMomentGuestDining, alt: "A guest smiling over tacos, rice and cocktails under the thatched roof", aspect: "962 / 1634" },
  { image: imgMoment2, alt: "The lit pool framed by palm trees after sunset", aspect: "4 / 3" },
  { image: imgMoment3, alt: "A long banquet table dressed for a celebration", aspect: "4 / 3" },
  { image: imgMoment4, alt: "Signature cocktails lined up along the bar", aspect: "4 / 3" },
  { image: imgMoment5, alt: "The terrace restaurant glowing under warm lights", aspect: "4 / 3" },
  { image: imgMoment6, alt: "A guest sipping a chilled lemonade on the terrace", aspect: "457 / 797" },
]

export const momentsHashtag = "#TheClubhouseMoments"

/* -------------------------------------------------------------------------- */
/*  Testimonials                                                               */
/* -------------------------------------------------------------------------- */

export const testimonials = [
  {
    quote:
      "Amazing food, beautiful ambience and top notch service. The Clubhouse is truly a gem in Abuja.",
    name: "Tunde A.",
    note: "(Sample Review)",
  },
  {
    quote:
      "Great place to unwind with friends. The food, drinks and atmosphere are always on point.",
    name: "Ini E.",
    note: "(Sample Review)",
  },
  {
    quote:
      "The gym is excellent and the restaurant is just perfect. Everything about The Clubhouse feels premium.",
    name: "Kemi R.",
    note: "(Sample Review)",
  },
  {
    quote:
      "We hosted a birthday dinner poolside and every single guest asked how we found the place.",
    name: "Daniel O.",
    note: "(Sample Review)",
  },
]

/* -------------------------------------------------------------------------- */
/*  Gym / Events                                                               */
/* -------------------------------------------------------------------------- */

export const gymFeatures = [
  "Modern equipment",
  "Cardio & strength training",
  "Friendly environment",
  "Membership options",
]

/* -------------------------------------------------------------------------- */
/*  Swim                                                                       */
/* -------------------------------------------------------------------------- */

export const swimFeatures = [
  "Outdoor pool",
  "Poolside dining",
  "Sun loungers",
  "Lit after dark",
]

export const eventTypes = [
  "Birthdays",
  "Corporate Events",
  "Weddings",
  "Private Parties",
]
