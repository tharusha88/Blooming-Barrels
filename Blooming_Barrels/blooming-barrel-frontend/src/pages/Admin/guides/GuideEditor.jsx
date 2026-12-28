import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useRequest from '../../../hooks/useRequest';
import { getArticle, getArticleCategories } from '../../../utils/api';
import AdminPage from '../components/AdminPage';
import RequestState from '../components/RequestState';
import GuideForm from './GuideForm';
import './Guides.css';

const LIST = '/admin/guides';

export default function GuideEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  // The form needs the categories, and the saved guide when there is one.
  const load = useCallback(async () => {
    const [categories, saved] = await Promise.all([getArticleCategories(), id ? getArticle(id) : { success: true, article: null }]);
    if (!saved.success) return saved;
    if (id && !saved.article?.id) return { success: false, error: 'It may have been deleted. Go back and pick another guide.' };
    return { success: true, article: saved.article, categories: categories.categories || [], categoriesError: categories.error };
  }, [id]);
  const editor = useRequest(load);

  const onSaved = ({ id: savedId, finished }) => {
    if (finished || !savedId) navigate(LIST);
    else if (id) editor.reload();
    else navigate(`${LIST}/${savedId}`, { replace: true }); // The next save updates this draft instead of adding another.
  };

  return (
    <div className="guide-editor">
      <Link className="guide-back" to={LIST}>Back to care guides</Link>
      <AdminPage title={id ? 'Edit guide' : 'Write a guide'}>
        <RequestState request={editor} loading="Opening the editor" failed="This guide could not open">
          {({ article, categories, categoriesError }) => (
            <GuideForm key={id || 'new'} guide={article} categories={categories} categoriesError={categoriesError} onSaved={onSaved} />
          )}
        </RequestState>
      </AdminPage>
    </div>
  );
}
