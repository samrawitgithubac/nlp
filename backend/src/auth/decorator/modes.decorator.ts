import { SetMetadata } from "@nestjs/common";

export const MODES_KEY = 'modes';
export const Modes = (...modes: string[]) => SetMetadata(MODES_KEY, modes);