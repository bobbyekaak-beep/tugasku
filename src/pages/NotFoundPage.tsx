import { EmptyState, LinkButton } from '../components/ui';

export function NotFoundPage() {
  return (
    <section className="page page--narrow">
      <EmptyState
        icon="alert"
        title="Halaman tidak ditemukan"
        text="Alamat yang kamu buka tidak ada, atau tugasnya sudah dihapus."
        action={<LinkButton to="/">Kembali ke Beranda</LinkButton>}
      />
    </section>
  );
}
