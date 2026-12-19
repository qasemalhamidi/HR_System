import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1797630185903 implements MigrationInterface {
    name = 'Init1797630185903'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "departments" ("id" SERIAL NOT NULL, "nameAr" character varying NOT NULL, "nameEn" character varying NOT NULL, CONSTRAINT "UQ_578c47011bf3bc8f5944f1637c7" UNIQUE ("nameAr"), CONSTRAINT "UQ_e327e3b57a3148dfa72e4bf4cd2" UNIQUE ("nameEn"), CONSTRAINT "PK_839517a681a86bb84cbcc6a1e9d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "job_titles" ("id" SERIAL NOT NULL, "nameAr" character varying NOT NULL, "nameEn" character varying NOT NULL, CONSTRAINT "UQ_0a7cf25d2664e7c3d7c0268d8eb" UNIQUE ("nameAr"), CONSTRAINT "UQ_ea9a2ca65935d0fd69d2e9ea04d" UNIQUE ("nameEn"), CONSTRAINT "PK_09ddf4ace4b8a6a11ba4ce439e3" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('HR', 'Employee')`);
        await queryRunner.query(`CREATE TABLE "users" ("id" SERIAL NOT NULL, "email" character varying NOT NULL, "passwordHash" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'Employee', "employeeId" integer NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "UQ_a7191f881489123fab6c8e52738" UNIQUE ("employeeId"), CONSTRAINT "REL_a7191f881489123fab6c8e5273" UNIQUE ("employeeId"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."leaves_type_enum" AS ENUM('Annual', 'Sick', 'Unpaid', 'Other')`);
        await queryRunner.query(`CREATE TYPE "public"."leaves_status_enum" AS ENUM('Pending', 'Approved', 'Rejected')`);
        await queryRunner.query(`CREATE TABLE "leaves" ("id" SERIAL NOT NULL, "employeeId" integer NOT NULL, "type" "public"."leaves_type_enum" NOT NULL, "startDate" date NOT NULL, "endDate" date NOT NULL, "days" integer NOT NULL, "reason" text, "status" "public"."leaves_status_enum" NOT NULL DEFAULT 'Pending', "reviewNote" text, "reviewedAt" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4153ec7270da3d07efd2e11e2a7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_d4278e2dd5d9673eac18b6ab6f" ON "leaves"  ("employeeId") `);
        await queryRunner.query(`CREATE INDEX "IDX_8cf18b9a419a38a23e31c4ce30" ON "leaves"  ("status") `);
        await queryRunner.query(`CREATE TABLE "payslips" ("id" SERIAL NOT NULL, "employeeId" integer NOT NULL, "month" integer NOT NULL, "year" integer NOT NULL, "baseSalary" numeric(10,2) NOT NULL, "allowances" numeric(10,2) NOT NULL DEFAULT '0', "socialSecurity" numeric(10,2) NOT NULL DEFAULT '0', "leaveDeduction" numeric(10,2) NOT NULL DEFAULT '0', "otherDeductions" numeric(10,2) NOT NULL DEFAULT '0', "netSalary" numeric(10,2) NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_6649e9d00a524d13c122b226b88" UNIQUE ("employeeId", "month", "year"), CONSTRAINT "PK_2b1cd07059daf60cc440c9976e1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_c23f07f2047ae1ff9fef40ba06" ON "payslips"  ("year", "month") `);
        await queryRunner.query(`CREATE TYPE "public"."employees_status_enum" AS ENUM('Active', 'Inactive')`);
        await queryRunner.query(`CREATE TABLE "employees" ("id" SERIAL NOT NULL, "empNumber" character varying NOT NULL, "fNameAr" character varying NOT NULL, "lNameAr" character varying NOT NULL, "fNameEn" character varying NOT NULL, "lNameEn" character varying NOT NULL, "email" character varying NOT NULL, "phone" character varying NOT NULL, "deptId" integer NOT NULL, "jobTitleId" integer NOT NULL, "hireDate" date NOT NULL, "salary" numeric(10,2) NOT NULL, "status" "public"."employees_status_enum" NOT NULL DEFAULT 'Active', "createdAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_2f19a512e29c12703df7ee430d0" UNIQUE ("empNumber"), CONSTRAINT "UQ_765bc1ac8967533a04c74a9f6af" UNIQUE ("email"), CONSTRAINT "PK_b9535a98350d5b26e7eb0c26af4" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_624ed49d43749c850107480bc8" ON "employees"  ("deptId") `);
        await queryRunner.query(`CREATE INDEX "IDX_faa35befc241081a6b05010396" ON "employees"  ("status") `);
        await queryRunner.query(`CREATE TYPE "public"."attendance_status_enum" AS ENUM('Present', 'Late')`);
        await queryRunner.query(`CREATE TABLE "attendance" ("id" SERIAL NOT NULL, "employeeId" integer NOT NULL, "date" date NOT NULL, "checkIn" TIMESTAMP WITH TIME ZONE, "checkOut" TIMESTAMP WITH TIME ZONE, "status" "public"."attendance_status_enum" NOT NULL DEFAULT 'Present', CONSTRAINT "UQ_9bc37e611804f2566dbb4c85d22" UNIQUE ("employeeId", "date"), CONSTRAINT "PK_ee0ffe42c1f1a01e72b725c0cb2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_ff05fd5159e6d9d99514d46531" ON "attendance"  ("date") `);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "FK_a7191f881489123fab6c8e52738" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "leaves" ADD CONSTRAINT "FK_d4278e2dd5d9673eac18b6ab6f8" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "payslips" ADD CONSTRAINT "FK_3fa0aa64d0a6d751ea49e6cd804" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_624ed49d43749c850107480bc84" FOREIGN KEY ("deptId") REFERENCES "departments"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_b694b05b8835032ad86218edf3e" FOREIGN KEY ("jobTitleId") REFERENCES "job_titles"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "attendance" ADD CONSTRAINT "FK_07731c02b0333dc9b2678f98213" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "attendance" DROP CONSTRAINT "FK_07731c02b0333dc9b2678f98213"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_b694b05b8835032ad86218edf3e"`);
        await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_624ed49d43749c850107480bc84"`);
        await queryRunner.query(`ALTER TABLE "payslips" DROP CONSTRAINT "FK_3fa0aa64d0a6d751ea49e6cd804"`);
        await queryRunner.query(`ALTER TABLE "leaves" DROP CONSTRAINT "FK_d4278e2dd5d9673eac18b6ab6f8"`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "FK_a7191f881489123fab6c8e52738"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_ff05fd5159e6d9d99514d46531"`);
        await queryRunner.query(`DROP TABLE "attendance"`);
        await queryRunner.query(`DROP TYPE "public"."attendance_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_faa35befc241081a6b05010396"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_624ed49d43749c850107480bc8"`);
        await queryRunner.query(`DROP TABLE "employees"`);
        await queryRunner.query(`DROP TYPE "public"."employees_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_c23f07f2047ae1ff9fef40ba06"`);
        await queryRunner.query(`DROP TABLE "payslips"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8cf18b9a419a38a23e31c4ce30"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_d4278e2dd5d9673eac18b6ab6f"`);
        await queryRunner.query(`DROP TABLE "leaves"`);
        await queryRunner.query(`DROP TYPE "public"."leaves_status_enum"`);
        await queryRunner.query(`DROP TYPE "public"."leaves_type_enum"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
        await queryRunner.query(`DROP TABLE "job_titles"`);
        await queryRunner.query(`DROP TABLE "departments"`);
    }

}
