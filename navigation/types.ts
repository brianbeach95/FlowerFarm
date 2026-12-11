export type RootStackParamList = {
  Welcome: undefined;
  Map: undefined;
  Login: undefined;
  Register: undefined;
  CustomerDashboard: undefined;
  FarmerDashboard: undefined;
  FarmProfile: undefined;
  FlowerInventory: undefined;
  FarmDetails: { farmId: string };
  FlowerForm: { flowerId?: string } | undefined;
  OrderFlower: {farmId: string;  flowerId: string;};
  BrowseFarms: undefined;
  MyOrders: undefined;
  ManageOrders: undefined;
};