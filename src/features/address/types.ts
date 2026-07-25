export type AddressLabel = "Home" | "Work" | "Other";

export interface Address {
  id: string;
  label: AddressLabel;
  addressLine: string;
  city: string;
  pinCode: string;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export function formatAddress(address: Address): string {
  return `${address.addressLine}, ${address.city} - ${address.pinCode}`;
}
