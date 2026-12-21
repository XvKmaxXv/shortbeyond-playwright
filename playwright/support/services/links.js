export const linksService = (request) => {

    const authHeaders = (token) => {
        return token ? { Authorization: `Bearer ${token}` } : {}
    }

    const createLink = async (link, token) => {
        return await request.post('/api/links', {
            headers: authHeaders(token),
            data: link
        })
    }

    const createAndReturnLinkId = async (link, token) => {
        const response = await createLink(link, token)
        const body = await response.json()
        return body.data.id
    }

    const getLinks = async (token) => {
        return await request.get('/api/links', {
            headers: authHeaders(token)
        })
    }

    const removeLink = async (linkId, token) => {
        return await request.delete(`/api/links/${linkId}`, {
            headers: authHeaders(token)
        })
    }

    return {
        createLink,
        createAndReturnLinkId,
        getLinks,
        removeLink
    }
}
