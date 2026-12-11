export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Ready for Pickup"
  | "Completed";

export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  farmerId: string;
  farmName: string;
  flowerId: string;
  flowerName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: number;
};