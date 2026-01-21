import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Loader2, Plus } from 'lucide-react'

interface BlogFormData {
  title: string
  category: string
  description: string
  coverImage: string
  content: string
}

const createBlog = async (blogData: BlogFormData) => {
  const categoryArray = blogData.category.split(',').map(cat => cat.trim().toUpperCase())
  
  const response = await fetch('http://localhost:3001/blogs', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...blogData,
      category: categoryArray,
      date: new Date().toISOString(),
      id: Date.now().toString()
    }),
  })
  
  if (!response.ok) {
    throw new Error('Failed to create blog')
  }
  
  return response.json()
}

export default function CreateBlog() {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState<BlogFormData>({
    title: '',
    category: '',
    description: '',
    coverImage: '',
    content: ''
  })
  const [isExpanded, setIsExpanded] = useState(false)

  const createMutation = useMutation({
    mutationFn: createBlog,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blogs'] })
      setFormData({
        title: '',
        category: '',
        description: '',
        coverImage: '',
        content: ''
      })
      setIsExpanded(false)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    createMutation.mutate(formData)
  }

  const handleChange = (field: keyof BlogFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (!isExpanded) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create New Blog
          </CardTitle>
          <CardDescription>
            Share your knowledge and insights with the community
          </CardDescription>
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
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Create New Blog
        </CardTitle>
        <CardDescription>
          Fill in the details below to create a new blog post
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <Input
              placeholder="Enter blog title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Categories</label>
            <Input
              placeholder="FINANCE, TECH, CAREER (comma separated)"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <Textarea
              placeholder="Brief description of your blog"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Cover Image URL</label>
            <Input
              placeholder="https://example.com/image.jpg"
              value={formData.coverImage}
              onChange={(e) => handleChange('coverImage', e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Content</label>
            <Textarea
              placeholder="Write your blog content here..."
              value={formData.content}
              onChange={(e) => handleChange('content', e.target.value)}
              rows={6}
              required
            />
          </div>

          {createMutation.isError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600 text-sm">Failed to create blog. Please try again.</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button 
              type="submit" 
              disabled={createMutation.isPending}
              className="flex-1"
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Blog'
              )}
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={() => setIsExpanded(false)}
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

