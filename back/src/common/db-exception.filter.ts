import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common';
import { QueryFailedError } from 'typeorm';

/** Turns common PostgreSQL constraint errors into clean HTTP responses. */
@Catch(QueryFailedError)
export class DbExceptionFilter implements ExceptionFilter {
  catch(err: QueryFailedError & { driverError?: { code?: string } }, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    const code = err.driverError?.code ?? (err as any).code;
    if (code === '23505') return res.status(HttpStatus.CONFLICT).json({ statusCode: 409, message: 'Duplicate value (already exists)' });
    if (code === '23503') return res.status(HttpStatus.CONFLICT).json({ statusCode: 409, message: 'Record is referenced by other data' });
    console.error(err);
    return res.status(500).json({ statusCode: 500, message: 'Internal server error' });
  }
}
