export class Address {
  AddressType: string;
  AddressName: string;
  AddressExtraName: string;
  AddressDetail: string;
  AddressStreet: string;
  AddressUnit: string;
  AddressBuilding: string;
  AddressCity: string;
  AddressState: string;
  AddressZip: string;
  AddressCountry: string;

  constructor(data: Partial<Address> = {}) {
    this.AddressType = data.AddressType ?? "";
    this.AddressName = data.AddressName ?? "";
    this.AddressExtraName = data.AddressExtraName ?? "";
    this.AddressDetail = data.AddressDetail ?? "";
    this.AddressStreet = data.AddressStreet ?? "";
    this.AddressUnit = data.AddressUnit ?? "";
    this.AddressBuilding = data.AddressBuilding ?? "";
    this.AddressCity = data.AddressCity ?? "";
    this.AddressState = data.AddressState ?? "";
    this.AddressZip = data.AddressZip ?? "";
    this.AddressCountry = data.AddressCountry ?? "";
  }
}