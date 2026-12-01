import { EstadoPedido } from '../../generated/prisma/enums.js';
import { IsEnum } from 'class-validator';

export class UpdatePedidoDto {
  @IsEnum(EstadoPedido)
  estado: EstadoPedido;
}
