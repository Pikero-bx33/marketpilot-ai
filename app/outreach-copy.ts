import type { RelevantContact } from "./contact-research";
import { dropshippingCatalogue, type CatalogueCategory } from "./dropshipping-catalogue";
import type { CitedText } from "./live-report";

export type OutreachFinding = CitedText & { category?: CatalogueCategory };

const subject = "📦 Boost Your Business with Dropshipping! 🌐";
const currentOutreachOffer = { productCount: "20,000", deliveryCountryCount: 25 };

function firstName(name: string) {
  const [surname, givenNames] = name.trim().split(",", 2);
  if (givenNames?.trim() && !/^(?:Jr\.?|Sr\.?|II|III|IV)$/i.test(givenNames.trim())) {
    return givenNames.trim().split(/\s+/)[0];
  }

  const [first, second] = surname.split(/\s+/);
  const isUppercase = first !== first.toLowerCase() && first === first.toUpperCase();
  if (isUppercase && second && second !== second.toUpperCase()) return second;
  return first || "[firstname]";
}

export function createOutreachDraft({ contact, finding }: {
  contact: RelevantContact;
  finding?: OutreachFinding;
}) {
  const name = firstName(contact.name);
  const category = finding?.category
    ? dropshippingCatalogue.categories[finding.category].toLowerCase().replace(/ products$/, "")
    : "[category]";
  const { productCount, deliveryCountryCount } = currentOutreachOffer;
  const evidence = finding?.category ? finding : {
    value: `${contact.name} · ${contact.role} · ${contact.employer}`,
    sourceUrls: contact.sourceUrls,
  };

  return {
    evidence,
    draft: {
      subject,
      body: `Dear ${name},

I noticed that you are running an online store specialised in the ${category} products.

Have you ever considered using Dropshipping to help grow your business ?

🌟 The Advantages of Dropshipping:
1. No Inventory Management: Focus on sales and marketing while we handle the inventory.
2. Low Initial Costs: Start with a minimal budget without heavy investments in stock.
3. Flexibility and Scalability: Easily adjust your offerings based on market trends.
4. Wide Range of Products: Access a diverse catalog to meet all your customers' needs.
5. Direct Shipping: Your customers receive their products directly from us, ensuring fast and reliable delivery.

🎯 Why Choose Our Dropshipping Service?
1. A product catalog of over ${productCount} carefully sourced items: Enjoy a wide range of high-quality products, selected to meet the diverse needs of your clientele.
2. Efficient and robust logistics: White-label delivery to ${deliveryCountryCount} EU countries, ensuring fast and discreet shipping.
3. Commercial support and real-time customer service: Benefit from constant and personalized support to maximize your success.

💬 Interested in dropshipping and want to learn more?

Feel free to contact me directly via LinkedIn or schedule a meeting on my Calendly for a deeper discussion.

Together, let's take your business to the next level!`,
      linkedin: `Hi ${name},

I noticed your online store specialises in ${category} products. Have you considered using dropshipping to grow your business?

You can test new products without buying stock upfront. We handle the inventory and ship directly to your customers, so you can focus on sales and marketing.

Our catalogue has over ${productCount} products, with white-label delivery to ${deliveryCountryCount} EU countries, commercial support and real-time customer service.

Interested in learning more? Feel free to message me here or schedule a chat on my Calendly.`,
    },
  };
}
