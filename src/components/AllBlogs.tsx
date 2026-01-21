import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Calendar, Folder } from 'lucide-react'

interface Blog {
  id: string
  title: string
  category: string[]
  description: string
  date: string
  coverImage: string
  content: string
}

const fetchBlogs = async (): Promise<Blog[]> => {
  const response = await fetch('http://localhost:3001/blogs')
  if (!response.ok) {
    throw new Error('Failed to fetch blogs')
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

const SkeletonCard = () => (
  <Card className="animate-pulse">
    <div className="h-48 w-full bg-gray-200 rounded-t-lg" />
    <CardHeader>
      <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </CardHeader>
    <CardContent>
      <div className="h-4 bg-gray-200 rounded w-full mb-2" />
      <div className="h-4 bg-gray-200 rounded w-5/6" />
    </CardContent>
  </Card>
)

const BlogCard = ({ blog }: { blog: Blog }) => {
  const navigate = useNavigate()
  
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300 cursor-pointer" onClick={() => navigate(`/blogs/${blog.id}`)}>
      <img 
        src={blog.coverImage} 
        alt={blog.title}
        className="w-full h-48 object-cover"
      />
      <CardHeader>
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {blog.category.map((cat) => (
            <span 
              key={cat}
              className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
            >
              <Folder className="w-3 h-3" />
              {cat}
            </span>
          ))}
        </div>
        <CardTitle className="text-xl">{blog.title}</CardTitle>
        <CardDescription className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          {formatDate(blog.date)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 line-clamp-3">{blog.description}</p>
      </CardContent>
      <CardFooter>
        <Button variant="outline" className="w-full">
          Read More
        </Button>
      </CardFooter>
    </Card>
  )
}

export default function AllBlogs() {
  const navigate = useNavigate()

  const { data: blogs, isLoading, error } = useQuery({
    queryKey: ['blogs'],
    queryFn: fetchBlogs
  })

  if (isLoading) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-6">All Blogs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="py-8 text-center">
            <p className="text-red-600 font-medium">Error loading blogs</p>
            <p className="text-gray-600 mt-2">Please make sure the JSON server is running</p>
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline" 
              className="mt-4"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">All Blogs</h2>
      {blogs && blogs.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-gray-600">No blogs yet. Be the first to create one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs?.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}
    </div>
  )
}

