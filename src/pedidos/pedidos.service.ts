
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePedidoDto } from './dto/create-pedido.dto.js';
import { UpdatePedidoDto } from './dto/update-pedido.dto.js';

@Injectable()
export class PedidosService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.pedido.findMany({
      include: {
        producto: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  findMine(userId: number) {
    return this.prisma.pedido.findMany({
      where: { userId },
      include: {
        producto: true,
      },
    });
  }

  async findOne(id: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: {
        producto: true,
      },
    });

    if (!pedido) {
      throw new NotFoundException('Pedido no encontrado');
    }

    return pedido;
  }

  create(userId: number, createPedidoDto: CreatePedidoDto) {
    return this.prisma.pedido.create({
      data: {
        userId,
        productoId: createPedidoDto.productoId,
        cantidad: createPedidoDto.cantidad,
      },
    });
  }

  async update(id: number, updatePedidoDto: UpdatePedidoDto) {
    return this.prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.findUnique({
        where: { id },
      });

      if (!pedido) {
        throw new NotFoundException('Pedido no encontrado');
      }

      if (pedido.estado !== 'PENDIENTE') {
        throw new ConflictException(
          'Solo se pueden modificar pedidos pendientes',
        );
      }

      if (updatePedidoDto.estado === 'CONFIRMADO') {
        // Cambia el estado solamente si sigue pendiente.
        const pedidoActualizado = await tx.pedido.updateMany({
          where: {
            id,
            estado: 'PENDIENTE',
          },
          data: {
            estado: 'CONFIRMADO',
          },
        });

        if (pedidoActualizado.count === 0) {
          throw new ConflictException(
            'El pedido ya fue modificado por otra operación',
          );
        }

        // Descuenta únicamente si existe suficiente inventario.
        const productoActualizado = await tx.producto.updateMany({
          where: {
            id: pedido.productoId,
            stock: {
              gte: pedido.cantidad,
            },
          },
          data: {
            stock: {
              decrement: pedido.cantidad,
            },
          },
        });

        if (productoActualizado.count === 0) {
          throw new ConflictException(
            'No hay suficiente stock para confirmar el pedido',
          );
        }
      } else if (updatePedidoDto.estado === 'CANCELADO') {
        const pedidoActualizado = await tx.pedido.updateMany({
          where: {
            id,
            estado: 'PENDIENTE',
          },
          data: {
            estado: 'CANCELADO',
          },
        });

        if (pedidoActualizado.count === 0) {
          throw new ConflictException(
            'El pedido ya fue modificado por otra operación',
          );
        }
      } else {
        throw new ConflictException(
          'El pedido debe confirmarse o cancelarse',
        );
      }

      return tx.pedido.findUnique({
        where: { id },
        include: {
          producto: true,
        },
      });
    });
  }
}
