// Icon names used in constants/siteContent.js, resolved here so the content files stay plain data.
import {
  MessagesSquare, TrendingUp, ClipboardCheck, Handshake, PackageCheck, Network, Search, Briefcase, Repeat,
  Users, Award, MapPin, Lock, Scale, Wheat, Apple, BedDouble, Shirt, Fish, Package,
} from "lucide-react";

export const ICONS = {
  MessagesSquare, TrendingUp, ClipboardCheck, Handshake, PackageCheck, Network, Search, Briefcase, Repeat,
  Users, Award, MapPin, Lock, Scale, Wheat, Apple, BedDouble, Shirt, Fish, Package,
};

export const iconFor = (name) => ICONS[name] || Package;
