import { FC } from "react";
import { FAQ_DATA } from "@/lib/faq";
import { FaqList } from "./FaqList";

export const FAQSection: FC = () => (
  <FaqList
    title="Frequently asked questions"
    intro="How the rates are sourced, how often they change, and how to use the same data in your own app."
    items={FAQ_DATA}
  />
);
