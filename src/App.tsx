import { BrowserRouter as Router } from 'react-router-dom'
import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { Textarea } from './components/ui/textarea'
import { Calendar, Folder, Plus, Loader2, Upload, Trash2, AlertTriangle } from 'lucide-react'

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

const fetchBlog = async (id: string): Promise<Blog> => {
  const response = await fetch(`http://localhost:3001/blogs/${id}`)
  if (!response.ok) {
    throw new Error('Failed to fetch blog')
  }
  return response.json()
}

const createBlog = async (blogData: {
  title: string
  category: string
  description: string
  coverImage: string
  content: string
}) => {
  const categoryArray = blogData.category.split(',').map(cat => cat.trim().toUpperCase())
  
  const response = await fetch('http://localhost:3001/blogs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...blogData,
      category: categoryArray,
      date: new Date().toISOString(),
      id: Date.now().toString()
    }),
  })
  
  if (!response.ok) throw new Error('Failed to create blog')
  return response.json()
}

const deleteBlog = async (id: string): Promise<void> => {
  const response = await fetch(`http://localhost:3001/blogs/${id}`, {
    method: 'DELETE',
  })
  
  if (!response.ok) throw new Error('Failed to delete blog')
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

// Create Blog Form Component
function CreateBlogForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    coverImage: '',
    content: ''
  })
  const [isExpanded, setIsExpanded] = useState(false)
  const [uploading, setUploading] = useState(false)

  const createMutation = useMutation({
    mutationFn: createBlog,
    onSuccess: () => {
      setFormData({ title: '', category: '', description: '', coverImage: '', content: '' })
      setIsExpanded(false)
      onSuccess()
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    
    try {
      const reader = new FileReader()
      reader.onload = (event) => {
        setFormData(prev => ({ ...prev, coverImage: event.target?.result as string }))
        setUploading(false)
      }
      reader.onerror = () => {
        setUploading(false)
      }
      reader.readAsDataURL(file)
    } catch (error) {
      setUploading(false)
    }
  }

  if (!isExpanded) {
    return (
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Plus className="w-5 h-5" />
            Create New Blog
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button onClick={() => setIsExpanded(true)} className="w-full">
            <Plus className="w-4 h-4 mr-2" />
            Create Blog
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Plus className="w-5 h-5" />
          Create New Blog
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input
            placeholder="Title"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
          />
          <Input
            placeholder="Categories (comma separated)"
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
            required
          />
          <Textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            required
          />
          
          <div className="space-y-2">
            <label className="block text-sm font-medium">Cover Image</label>
            <div className="flex gap-2">
              <label className="flex-1 cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <div className="flex items-center justify-center w-full h-10 border border-gray-200 rounded-md bg-white hover:bg-gray-50 transition-colors">
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                  ) : (
                    <span className="flex items-center text-sm text-gray-600">
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Image
                    </span>
                  )}
                </div>
              </label>
            </div>
            
            {formData.coverImage && (
              <div className="relative mt-2">
                <img
                  src={formData.coverImage}
                  alt="Preview"
                  className="w-full h-32 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2 w-6 h-6"
                  onClick={() => setFormData(prev => ({ ...prev, coverImage: '' }))}
                >
                  ×
                </Button>
              </div>
            )}
          </div>
          
          <Textarea
            placeholder="Content"
            rows={4}
            value={formData.content}
            onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            required
          />
          {createMutation.isError && (
            <p className="text-red-600 text-sm">Failed to create blog</p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={createMutation.isPending || uploading || !formData.coverImage} className="flex-1">
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Create
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsExpanded(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// Blog List Component (Left Panel)
function BlogList({ selectedId, onSelect }: { selectedId?: string; onSelect: (id: string) => void }) {
  const { data: blogs, isLoading, error } = useQuery({
    queryKey: ['blogs'],
    queryFn: fetchBlogs
  })

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <div className="h-24 bg-gray-200 rounded" />
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card className="bg-red-50">
        <CardContent className="py-4 text-center">
          <p className="text-red-600">Error loading blogs</p>
          <p className="text-gray-600 text-sm">Make sure JSON server is running</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      {blogs?.map((blog) => (
        <Card
          key={blog.id}
          className={`cursor-pointer transition-all ${
            selectedId === blog.id ? 'ring-2 ring-blue-500' : 'hover:shadow-md'
          }`}
          onClick={() => onSelect(blog.id)}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              {blog.category.map((cat) => (
                <span key={cat} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-full">
                  {cat}
                </span>
              ))}
            </div>
            <CardTitle className="text-base line-clamp-1">{blog.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 text-xs">
              <Calendar className="w-3 h-3" />
              {formatDate(blog.date)}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-sm text-gray-600 line-clamp-2">{blog.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Blog Detail Component (Right Panel)
function BlogDetailView({ id, onDelete }: { id: string; onDelete: () => void }) {
  const queryClient = useQueryClient()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const { data: blog, isLoading, error } = useQuery({
    queryKey: ['blog', id],
    queryFn: () => fetchBlog(id),
    enabled: !!id
  })

  const deleteMutation = useMutation({
    mutationFn: deleteBlog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] })
      queryClient.invalidateQueries({ queryKey: ['blog', id] })
      onDelete()
    }
  })

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-gray-200 rounded w-3/4" />
        <div className="h-4 bg-gray-200 rounded w-1/4" />
        <div className="h-64 bg-gray-200 rounded w-full" />
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded" />
          <div className="h-4 bg-gray-200 rounded w-5/6" />
        </div>
      </div>
    )
  }

  if (error || !blog) {
    return (
      <Card className="bg-red-50">
        <CardContent className="py-8 text-center">
          <p className="text-red-600">Error loading blog</p>
        </CardContent>
      </Card>
    )
  }

  const handleDelete = () => {
    deleteMutation.mutate(id)
    setShowDeleteConfirm(false)
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <img
          src={blog.coverImage}
          alt={blog.title}
          className="w-full h-48 object-cover rounded-lg"
        />
        <Button
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2"
          onClick={() => setShowDeleteConfirm(true)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="flex items-center gap-2 flex-wrap">
        {blog.category.map((cat) => (
          <span key={cat} className="px-2 py-1 bg-gray-100 text-gray-600 text-sm rounded-full flex items-center gap-1">
            <Folder className="w-4 h-4" />
            {cat}
          </span>
        ))}
        <span className="text-gray-500 text-sm flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          {formatDate(blog.date)}
        </span>
      </div>
      <h1 className="text-2xl font-bold">{blog.title}</h1>
      <div className="prose prose-gray">
        {blog.content.split('\n\n').map((paragraph, i) => (
          <p key={i} className="text-gray-700 leading-relaxed">{paragraph}</p>
        ))}
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                Delete Blog
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Are you sure you want to delete "{blog.title}"? This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteMutation.isPending}
                  className="flex-1"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  Delete
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteConfirm(false)}
                  disabled={deleteMutation.isPending}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

// Main Layout Component
function BlogLayout() {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data: blogs } = useQuery({
    queryKey: ['blogs'],
    queryFn: fetchBlogs
  })

  if (!selectedId && blogs && blogs.length > 0) {
    setSelectedId(blogs[0].id)
  }

  const handleCreateSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['blogs'] })
  }

  const handleDelete = () => {
    setSelectedId(null)
    queryClient.invalidateQueries({ queryKey: ['blogs'] })
  }

  return (
    <div className="container mx-auto py-6 px-4">
      <h1 className="text-2xl font-bold mb-6">Blog Platform</h1>
      
      <CreateBlogForm onSuccess={handleCreateSuccess} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <h2 className="text-lg font-semibold mb-3">All Blogs</h2>
          <BlogList selectedId={selectedId || undefined} onSelect={setSelectedId} />
        </div>
        
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold mb-3">Blog Detail</h2>
          {selectedId ? (
            <BlogDetailView id={selectedId} onDelete={handleDelete} />
          ) : (
            <Card>
              <CardContent className="py-12 text-center text-gray-500">
                Select a blog to view details
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <BlogLayout />
      </div>
    </Router>
  )
}

export default App

