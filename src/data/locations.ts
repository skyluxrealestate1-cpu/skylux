export interface LocationDetails {
  id: string;
  nameEn: string;
  nameAr: string;
  addressEn: string;
  addressAr: string;
  statusEn: string;
  statusAr: string;
  isComingSoon: boolean;
  mapsUrl: string;
}

export const locationsData: LocationDetails[] = [
  {
    id: "main-hq",
    nameEn: "Main Corporate HQ",
    nameAr: "المقر الإداري الرئيسي",
    addressEn: "Financial & Business Center, Cairo, Egypt",
    addressAr: "مركز المال والأعمال التجاري، القاهرة، مصر",
    statusEn: "Operational / Main Office",
    statusAr: "مفتوح ومستعد لاستقبال العملاء والمعاينات",
    isComingSoon: false,
    mapsUrl: "#"
  },
  {
    id: "new-cairo",
    nameEn: "Business Hub / New Cairo",
    nameAr: "مركز الأعمال / القاهرة الجديدة",
    addressEn: "Premium Commercial Hub, New Cairo",
    addressAr: "منطقة حيوية تجارية، القاهرة الجديدة",
    statusEn: "COMING SOON — Under Construction",
    statusAr: "قريباً — قيد التأسيس والتجهيز الإنشائي",
    isComingSoon: true,
    mapsUrl: "#"
  }
];
