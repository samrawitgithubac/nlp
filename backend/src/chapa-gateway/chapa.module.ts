import { Module } from "@nestjs/common";
import { chapaService } from "./chapa.service";
import { chapaController } from "./chapa.controller";


@Module({
    providers:[chapaService],
    controllers:[chapaController],
    exports: [chapaService]
})
export class ChapaModule{}
