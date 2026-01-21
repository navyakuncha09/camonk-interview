import { useQuery } from '@tanstack/react-query'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { ArrowLeft, Calendar, Folder, Loader2 } from 'lucide-react'

interface Blog {
  id: string
  title: string
  category: string[]
  description: string
  date: string
  coverImage: string
  content: string
}

const fetchBlog = async (id: string): Promise<Blog> => {
  const response = await fetch(`http://localhost:3001/blogs/${id}`)
  if (!response.ok) {
    throw new Error('Failed to fetch blog')
  }
  return response.json()
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const SkeletonDetail = () => (
  <Card className="animate-pulse">
    <CardContent className="py-8">
      <div className="h-8 bg-gray-200 rounded w-3/4 mb-4" />
      <div className="h-4 bg-gray-200 rounded w-1/4 mb-8" />
      <div className="h-64 bg-gray-200 rounded w-full mb-4" />
      <div className="space-y-3">
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-full" />
        <div className="h-4 bg-gray-200 rounded w-5/6" />
      </div>
    </CardContent>
  </Card>
)

export default function BlogDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: blog, isLoading, error } = useQuery({
    queryKey: ['blog', id],
    queryFn: () => fetchBlog(id!),
    enabled: !!id
  })

  if (isLoading) {
    return (
      <div className="container mx-auto py-8 max-w-4xl">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Blogs
        </Button>
        <SkeletonDetail />
      </div>
    )
  }

  if (error || !blog) {
    return (
      <div className="container mx-auto py-8">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="py-8 text-center">
            <p className="text-red-600 font-medium">Error loading blog</p>
            <p className="text-gray-600 mt-2">The blog you're looking for doesn't exist</p>
            <Button 
              onClick={() => navigate('/')} 
              variant="outline" 
              className="mt-4"
            >
              Back to Blogs
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <Button 
        variant="ghost" 
        onClick={() => navigate('/')}
        className="mb-4"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Blogs
      </Button>

      <article>
        <img 
          src={blog.coverImage} 
          alt={blog.title}
          className="w-full h-64 md:h-96 object-cover rounded-lg mb-8"
        />

        <div className="flex items-center gap-4 mb-4">
          {blog.category.map((cat) => (
            <span 
              key={cat}
              className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full"
            >
              <Folder className="w-4 h-4" />
              {cat}
            </span>
          ))}
          <span className="inline-flex items-center gap-1 text-gray-500 text-sm">
            <Calendar className="w-4 h-4" />
            {formatDate(blog.date)}
          </span>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-6">{blog.title}</h1>
        
        <div className="prose prose-gray max-w-none">
          {blog.content.split('\n\n').map((paragraph, index) => (
            <p key={index} className="mb-4 text-gray-700 leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </div>
  )
}

