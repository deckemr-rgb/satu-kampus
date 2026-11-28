CREATE TABLE `audit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`waktu` text NOT NULL,
	`aktor` text NOT NULL,
	`aksi` text NOT NULL,
	`objek` text NOT NULL,
	`rincian` text
);
--> statement-breakpoint
CREATE TABLE `keuangan_bulanan` (
	`snapshot_id` text NOT NULL,
	`unit_id` text NOT NULL,
	`tahun` integer NOT NULL,
	`bulan` integer NOT NULL,
	`jenis` text NOT NULL,
	`kategori` text NOT NULL,
	`jumlah` integer NOT NULL,
	`anggaran` integer,
	PRIMARY KEY(`snapshot_id`, `unit_id`, `tahun`, `bulan`, `jenis`, `kategori`),
	FOREIGN KEY (`snapshot_id`) REFERENCES `snapshot`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "keu_bulan" CHECK("keuangan_bulanan"."bulan" between 1 and 12)
);
--> statement-breakpoint
CREATE TABLE `mahasiswa_agregat` (
	`snapshot_id` text NOT NULL,
	`tahun_akademik` text NOT NULL,
	`prodi_id` text NOT NULL,
	`unit_id` text NOT NULL,
	`jenjang` text NOT NULL,
	`jalur` text NOT NULL,
	`kelompok_ukt` integer NOT NULL,
	`angkatan` integer NOT NULL,
	`jumlah` integer NOT NULL,
	`jumlah_kip` integer NOT NULL,
	PRIMARY KEY(`snapshot_id`, `tahun_akademik`, `prodi_id`, `jalur`, `kelompok_ukt`, `angkatan`),
	FOREIGN KEY (`snapshot_id`) REFERENCES `snapshot`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "mhs_kelompok" CHECK("mahasiswa_agregat"."kelompok_ukt" between 0 and 6),
	CONSTRAINT "mhs_kip" CHECK("mahasiswa_agregat"."jumlah_kip" between 0 and "mahasiswa_agregat"."jumlah")
);
--> statement-breakpoint
CREATE TABLE `posisi_keuangan` (
	`snapshot_id` text NOT NULL,
	`tanggal` text NOT NULL,
	`kas` integer NOT NULL,
	`investasi_jangka_pendek` integer NOT NULL,
	`dana_abadi` integer NOT NULL,
	`label` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `tanggal`),
	FOREIGN KEY (`snapshot_id`) REFERENCES `snapshot`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `prodi` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`nama` text NOT NULL,
	`unit_id` text NOT NULL,
	`jenjang` text NOT NULL,
	`iup` integer NOT NULL,
	PRIMARY KEY(`snapshot_id`, `id`),
	FOREIGN KEY (`snapshot_id`) REFERENCES `snapshot`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `snapshot` (
	`id` text PRIMARY KEY NOT NULL,
	`domain` text NOT NULL,
	`konektor` text NOT NULL,
	`waktu_tarik` text NOT NULL,
	`label` text NOT NULL,
	`hash_isi` text NOT NULL,
	`jumlah_baris` integer NOT NULL,
	`aktif` integer DEFAULT false NOT NULL,
	`keterangan` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `snapshot_domain_hash` ON `snapshot` (`domain`,`hash_isi`);--> statement-breakpoint
CREATE INDEX `snapshot_domain_aktif` ON `snapshot` (`domain`,`aktif`);--> statement-breakpoint
CREATE TABLE `tarif` (
	`snapshot_id` text NOT NULL,
	`tahun_akademik` text NOT NULL,
	`prodi_id` text NOT NULL,
	`jenjang` text NOT NULL,
	`jalur` text NOT NULL,
	`kelompok_ukt` integer NOT NULL,
	`ukt_per_semester` integer NOT NULL,
	`ipi` integer NOT NULL,
	`bkt` integer,
	`ukt_kip_per_semester` integer,
	`label` text NOT NULL,
	PRIMARY KEY(`snapshot_id`, `tahun_akademik`, `prodi_id`, `jalur`, `kelompok_ukt`),
	FOREIGN KEY (`snapshot_id`) REFERENCES `snapshot`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "tarif_kelompok" CHECK("tarif"."kelompok_ukt" between 0 and 6)
);
--> statement-breakpoint
CREATE TABLE `unit` (
	`snapshot_id` text NOT NULL,
	`id` text NOT NULL,
	`nama` text NOT NULL,
	`jenis` text NOT NULL,
	`induk` text,
	PRIMARY KEY(`snapshot_id`, `id`),
	FOREIGN KEY (`snapshot_id`) REFERENCES `snapshot`(`id`) ON UPDATE no action ON DELETE cascade
);
