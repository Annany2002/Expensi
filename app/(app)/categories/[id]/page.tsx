import CategoriesView from '@/components/categories/CategoriesView';

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CategoriesView selectedId={id} />;
}
