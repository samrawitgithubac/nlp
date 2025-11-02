// user-response.dto.ts
import { Expose } from 'class-transformer';

export class UserResponseDto {
  
  @Expose()
  email: string;
  
  @Expose()
  firstName: string;
  
  @Expose()
  lastName: string;
  
  @Expose()
  phoneNo: string;
  
  @Expose()
  dateOfBirth: Date;
  
  @Expose()
  maritalStatus: string;
  
  @Expose()
  sex: string;
  
  @Expose()
  religion: string;
  
  @Expose()
  licenseNumber: string;
  
  @Expose()
  profession: string;

  @Expose()
  status: string;
}

export function mapToUserResponseDto(source: any): UserResponseDto {
  const dto = new UserResponseDto();
  
  // Direct mappings
  dto.email = source.email;
  dto.firstName = source.firstName;
  dto.lastName = source.lastName;
  dto.phoneNo = source.phoneNo;
  dto.dateOfBirth = source.dateOfBirth;
  
  // Handle nested objects with null checks
  dto.maritalStatus = source.maritalStatus 
    ? (typeof source.maritalStatus === 'object' 
        ? source.maritalStatus.type 
        : source.maritalStatus)
    : null;
    
  dto.sex = source.sex
    ? (typeof source.sex === 'object' 
        ? source.sex.type 
        : source.sex)
    : null;
    
  dto.religion = source.religion
    ? (typeof source.religion === 'object' 
        ? source.religion.type 
        : source.religion)
    : null;
  
  // Safely handle MedicalStaff which might be null
  const medicalStaff = source.MedicalStaff;
  dto.licenseNumber = medicalStaff?.licenseNumber || null;
  dto.profession = medicalStaff?.profession?.name || null;
  dto.status = medicalStaff?.status?.name || null;
  
  return dto;
}

export class InstitutionResponseDto {
  
  @Expose()
  companyName: string;
  
  @Expose()
  email: string;
  
  @Expose()
  phoneNo: string;
  
  @Expose()
  license: string;
  
  @Expose()
  type: string;

  @Expose()
  status: string;

  @Expose()
  location: Array<LocationResponseDto>;


}

export class LocationResponseDto {

  @Expose()
  id: number;

  @Expose()
  country: string;
  
  @Expose()
  region: string;
  
  @Expose()
  zone: string;
  
  @Expose()
  wereda: string;
  
  @Expose()
  city: string;

  @Expose()
  kebele: string;

  @Expose()
  latitude: string; 

  @Expose()
  longitude: string;
}

export function mapToInstitutionResponseDto(source: any): InstitutionResponseDto {
  const dto = new InstitutionResponseDto();
  
  // Direct mappings
  dto.companyName = source.companyName;
  dto.email = source.email;
  dto.phoneNo = source.phoneNo;
  dto.license = source.license;
  
  // Handle nested objects
  dto.type = typeof source.type === 'object' 
    ? source.type.name 
    : source.type;
    
  dto.status = typeof source.status === 'object' 
    ? source.status.name 
    : source.status;

  dto.location = Array.isArray(source.Location) 
    ? source.Location.map((loc: any) => mapToLocationResponseDto(loc))
    : [];
  
  return dto;
}

export function mapToLocationResponseDto(source: any): LocationResponseDto {
  const dto = new LocationResponseDto();
  
  // Direct mappings
  dto.id = source.id;
  dto.country = source.country;
  dto.region = source.region;
  dto.zone = source.zone;
  dto.wereda = source.wereda;
  dto.city = source.city;
  dto.kebele = source.kebele;
  dto.latitude = source.latitude; 
  dto.longitude = source.longitude; 
  
  return dto;
}