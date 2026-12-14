// Each article has a heading, body and optional destination.
export const home = "intra.meridian.local";
export const sites = {
  [home]: {
    short: "Staff home",
    title: "Meridian Staff Portal",
    brand: "MERIDIAN",
    tag: "STAFF NETWORK   /   INTERNAL USE ONLY",
    color: "#214768",
    accent: "#c76121",
    items: [
      [
        "Welcome to the staff network",
        "Friday, October 22, 2004    |    Chicago office    |    12 users online",
      ],
      [
        "Maintenance window tonight",
        "Network drives will be unavailable after 6 PM. Save your documents locally and log off before you leave. Contact the help desk at ext. 221.",
        "help.meridian.local",
      ],
      [
        "Employee classifieds",
        "Two Cubs tickets, a 56k modem and more. See the latest posts from your colleagues.",
        "www.theboard.net",
      ],
      [
        "What’s happening downtown",
        "Construction on Lake Street continues through Monday. Check the evening commuter update.",
        "www.lakewire.com",
      ],
      [
        "The view from floor seven",
        "New photographs from our very own Martin Hale. Last updated October 12.",
        "www.halephoto.net",
      ],
      [
        "Conference room bookings",
        "The big room is reserved for the quarterly review on Monday at 9. Please return the projector cart by 8:30.",
      ],
      [
        "Payroll reminder",
        "Signed time sheets must be in the blue tray by noon on the 20th.",
      ],
    ],
  },
  "help.meridian.local": {
    short: "IT Help Desk",
    title: "Information Services",
    brand: "IT SUPPORT",
    tag: "MERIDIAN   /   INFORMATION SERVICES",
    color: "#37485d",
    accent: "#287756",
    items: [
      [
        "Shared drives offline",
        "The replacement controller arrived this afternoon. We expect to restore access to F: and G: by Saturday at 10 AM.",
      ],
      [
        "Printer jam on seven",
        "Use the printer by the records room until further notice. We are still waiting for a replacement feed roller.",
      ],
      [
        "Moving desks?",
        "Please label the back of your monitor and tower with your extension. Leave the power cables connected.",
      ],
      ["Back to the staff portal", "Read today’s announcements.", home],
    ],
  },
  "www.theboard.net": {
    short: "Classifieds",
    title: "The Board | Classifieds",
    brand: "the board.",
    tag: "LOCAL CLASSIFIEDS   •   CHICAGO / IL",
    color: "#653771",
    accent: "#a44a08",
    items: [
      [
        "FOR SALE    Two Cubs tickets — SOLD",
        "Oct 14   |   Thanks everyone. See you next spring!  – Ben, accounts",
      ],
      [
        "FREE    External modem",
        "Oct 13   |   US Robotics Sportster 56K with original packaging. Just switched to DSL. Pick up on 7.",
      ],
      [
        "WANTED    Ride to Oak Park",
        "Oct 13   |   Anyone leaving after six? The Green Line is running late again.",
        "www.lakewire.com",
      ],
      [
        "FOR SALE    Olympus OM-1",
        "Oct 12   |   Includes 50mm lens and strap. Foam replaced. See sample photos here.",
        "www.halephoto.net",
      ],
      [
        "FOUND    Blue umbrella",
        "Oct 11   |   Left in the lobby on Friday. Ask at reception.",
      ],
    ],
  },
  "www.lakewire.com": {
    title: "LakeWire Evening Edition",
    brand: "LakeWire",
    tag: "EVENING EDITION   /   OCTOBER 15, 2004",
    color: "#15344b",
    accent: "#a41618",
    items: [
      [
        "Rush hour delays on Lake Street",
        "Track repairs are slowing trains between the Loop and Oak Park. Allow an extra 25 minutes for your journey home.",
      ],
      [
        "Tonight’s forecast",
        "Clouds will roll in after sunset. Expect scattered showers and a low of 46 degrees. Winds from the west at 12 mph.",
      ],
      [
        "City through a lens",
        "Local amateur photographers share their favorite downtown views.",
        "www.halephoto.net",
      ],
      [
        "Weekend guide",
        "The annual fall book fair opens Saturday at 10 AM in Lincoln Square. Admission is free.",
      ],
      [
        "Community notices",
        "Browse local sales and announcements.",
        "www.theboard.net",
      ],
    ],
  },
  "www.halephoto.net": {
    short: "Photo Journal",
    title: "Martin’s Photo Journal",
    brand: "negative space",
    tag: "A PHOTOGRAPHY JOURNAL BY MARTIN HALE",
    color: "#264d49",
    accent: "#80502c",
    items: [
      [
        "October 12   /   Last light",
        "I stayed late on Tuesday and watched the light creep across the floor. All those little stripes on the carpet. For once the phones were quiet.",
      ],
      [
        "October 9   /   Contact sheets",
        "Three rolls back from the lab. One was completely black. I think the shutter finally gave up.",
      ],
      [
        "September 28   /   Moving sale",
        "Selling my old camera to fund a new one. Details on The Board.",
        "www.theboard.net",
      ],
      [
        "September 14   /   Out of town",
        "I’ll be up north for a week. Check LakeWire for weather updates.",
        "www.lakewire.com",
      ],
    ],
  },
};
