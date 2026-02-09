import { IsString, IsEmail, IsEnum, IsNotEmpty } from 'class-validator';

export enum InvestorType {
  INDIVIDUAL = 'Individual',
  INSTITUTION = 'Institution',
  FAMILY_OFFICE = 'Family Office',
}

export class CreateInvestorDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(InvestorType)
  investor_type: InvestorType;

  @IsEmail()
  email: string;
}
